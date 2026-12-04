"""roles + row-level security (D11, favorites plan part 4, variant R2)

Roles:
  - migration runner (POSTGRES_USER): owns the schema, runs Alembic, bypasses RLS.
  - tndc_app:  API. DML only, no DDL/TRUNCATE, subject to RLS.
  - tndc_jobs: scripts in the `jobs` container. DML only, BYPASSRLS (works across all users).
Passwords are not stored here; set them manually with ALTER ROLE ... PASSWORD.

Request context: the API sets app.user_id / app.session_token / app.role with
set_config(..., is_local => true) at the start of every transaction. Policies read it through
the rls_* functions below. No context -> NULLs -> user-owned tables return 0 rows.

Safe to apply before the API switches to tndc_app: the current superuser bypasses RLS.

Revision ID: 0011
Revises: 0010
"""
from typing import Sequence, Union

from alembic import op

revision: str = "0011"
down_revision: Union[str, None] = "0010"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None

ROLES = ("tndc_app", "tndc_jobs")

# Row belongs to app.user_id
USER_OWNED = (
    "favorites",
    "user_addresses",
    "user_profiles",
    "refresh_tokens",
    "email_verification_tokens",
    "password_reset_tokens",
)
# Logged-in user or guest cart token; staff sees all
CART_OR_ORDER = ("carts", "orders")
# Child table -> (parent table, FK column); visible iff the parent row is visible under its own policy
CHILDREN = {
    "cart_items": ("carts", "cart_id"),
    "order_items": ("orders", "order_id"),
    "payments": ("orders", "order_id"),
}
# Public read, staff write
CATALOG = (
    "categories",
    "category_translations",
    "products",
    "product_translations",
    "product_variants",
    "variant_prices",
    "price_history",
    "product_images",
    "gemstones",
    "product_gemstones",
    "product_embeddings",
    "exchange_rates",
    "shipping_methods",
)

ALL_RLS_TABLES = USER_OWNED + CART_OR_ORDER + tuple(CHILDREN) + CATALOG


def _enable(table: str) -> None:
    op.execute(f"ALTER TABLE {table} ENABLE ROW LEVEL SECURITY")
    op.execute(f"ALTER TABLE {table} FORCE ROW LEVEL SECURITY")


def upgrade() -> None:
    op.execute(
        """
        DO $$
        BEGIN
            IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'tndc_app') THEN
                CREATE ROLE tndc_app LOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE NOBYPASSRLS;
            END IF;
            IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'tndc_jobs') THEN
                CREATE ROLE tndc_jobs LOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE BYPASSRLS;
            END IF;
        END
        $$
        """
    )

    # --- 2. Privileges: data only, no DDL ---
    roles = ", ".join(ROLES)
    op.execute(f"GRANT USAGE ON SCHEMA public TO {roles}")
    op.execute(f"GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO {roles}")
    op.execute(f"GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO {roles}")
    op.execute(f"REVOKE ALL ON alembic_version FROM {roles}")
    # Tables/sequences created by later migrations (run by the same owner) get the same grants
    op.execute(
        f"ALTER DEFAULT PRIVILEGES IN SCHEMA public "
        f"GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO {roles}"
    )
    op.execute(f"ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT USAGE, SELECT ON SEQUENCES TO {roles}")

    # --- 3. Context readers. current_setting(..., true) -> NULL when unset; nullif covers '' ---
    op.execute(
        """
        CREATE FUNCTION rls_user_id() RETURNS bigint
        LANGUAGE sql STABLE AS
        $$ SELECT nullif(current_setting('app.user_id', true), '')::bigint $$
        """
    )
    op.execute(
        """
        CREATE FUNCTION rls_session_token() RETURNS text
        LANGUAGE sql STABLE AS
        $$ SELECT nullif(current_setting('app.session_token', true), '') $$
        """
    )
    op.execute(
        """
        CREATE FUNCTION rls_role() RETURNS text
        LANGUAGE sql STABLE AS
        $$ SELECT nullif(current_setting('app.role', true), '') $$
        """
    )
    # 'system' = trusted API paths without a known user: login/register, token refresh/reset, payment webhook
    op.execute(
        """
        CREATE FUNCTION rls_is_staff() RETURNS boolean
        LANGUAGE sql STABLE AS
        $$ SELECT coalesce(rls_role() IN ('Admin', 'Manager', 'system'), false) $$
        """
    )

    # --- 4. User-owned tables ---
    for t in USER_OWNED:
        _enable(t)
        op.execute(
            f"""
            CREATE POLICY {t}_owner ON {t}
            USING (user_id = rls_user_id() OR rls_role() = 'system')
            WITH CHECK (user_id = rls_user_id() OR rls_role() = 'system')
            """
        )

    # --- 5. Carts and orders: user OR guest token OR staff ---
    for t in CART_OR_ORDER:
        _enable(t)
        cond = "user_id = rls_user_id() OR session_token = rls_session_token() OR rls_is_staff()"
        op.execute(f"CREATE POLICY {t}_owner ON {t} USING ({cond}) WITH CHECK ({cond})")

    # --- 6. Children: the EXISTS subquery is itself filtered by the parent's policy ---
    for t, (parent, fk) in CHILDREN.items():
        _enable(t)
        cond = f"EXISTS (SELECT 1 FROM {parent} p WHERE p.id = {t}.{fk})"
        op.execute(f"CREATE POLICY {t}_via_{parent} ON {t} USING ({cond}) WITH CHECK ({cond})")

    # --- 7. Catalog: everyone reads, staff writes ---
    for t in CATALOG:
        _enable(t)
        op.execute(f"CREATE POLICY {t}_read ON {t} FOR SELECT USING (true)")
        op.execute(
            f"CREATE POLICY {t}_staff_write ON {t} FOR ALL "
            f"USING (rls_is_staff()) WITH CHECK (rls_is_staff())"
        )
    op.execute(
        "CREATE POLICY product_variants_reserve ON product_variants FOR UPDATE USING (true) WITH CHECK (true)"
    )


def downgrade() -> None:
    # DISABLE keeps policies around, so drop them explicitly
    op.execute(
        f"""
        DO $$
        DECLARE r record;
        BEGIN
            FOR r IN SELECT policyname, tablename FROM pg_policies WHERE schemaname = 'public'
                       AND tablename = ANY (ARRAY{list(ALL_RLS_TABLES)}::text[])
            LOOP
                EXECUTE format('DROP POLICY %I ON %I', r.policyname, r.tablename);
            END LOOP;
        END
        $$
        """
    )
    for t in ALL_RLS_TABLES:
        op.execute(f"ALTER TABLE {t} NO FORCE ROW LEVEL SECURITY")
        op.execute(f"ALTER TABLE {t} DISABLE ROW LEVEL SECURITY")

    op.execute("DROP FUNCTION rls_is_staff()")
    op.execute("DROP FUNCTION rls_role()")
    op.execute("DROP FUNCTION rls_session_token()")
    op.execute("DROP FUNCTION rls_user_id()")

    roles = ", ".join(ROLES)
    op.execute(
        f"ALTER DEFAULT PRIVILEGES IN SCHEMA public "
        f"REVOKE SELECT, INSERT, UPDATE, DELETE ON TABLES FROM {roles}"
    )
    op.execute(f"ALTER DEFAULT PRIVILEGES IN SCHEMA public REVOKE USAGE, SELECT ON SEQUENCES FROM {roles}")
    op.execute(f"REVOKE ALL ON ALL TABLES IN SCHEMA public FROM {roles}")
    op.execute(f"REVOKE ALL ON ALL SEQUENCES IN SCHEMA public FROM {roles}")
    op.execute(f"REVOKE ALL ON SCHEMA public FROM {roles}")
    op.execute(
        """
        DO $$
        BEGIN
            DROP ROLE IF EXISTS tndc_app;
            DROP ROLE IF EXISTS tndc_jobs;
        EXCEPTION WHEN dependent_objects_still_exist THEN
            RAISE NOTICE 'tndc_app/tndc_jobs still used in another database, roles kept';
        END
        $$
        """
    )
