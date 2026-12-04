"""exchange_rates: admin-set display rates to UAH (D9) + EUR currency

Revision ID: 0010
Revises: 0009
"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import postgresql

revision: str = "0010"
down_revision: Union[str, None] = "0009"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    # Allowed inside a transaction on PG 12+, as long as 'EUR' is not used in the same transaction
    op.execute("ALTER TYPE currency ADD VALUE IF NOT EXISTS 'EUR'")

    op.create_table(
        "exchange_rates",
        sa.Column(
            "currency",
            postgresql.ENUM(name="currency", create_type=False),
            primary_key=True,
        ),
        sa.Column("rate_to_uah", sa.Numeric(12, 4), nullable=False),
        sa.Column("source", sa.String(10), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        sa.Column("updated_by", sa.BigInteger(), nullable=True),
        sa.PrimaryKeyConstraint("currency", name="pk_exchange_rates"),
        sa.ForeignKeyConstraint(
            ["updated_by"], ["users.id"],
            name="fk_exchange_rates_updated_by_users",
            ondelete="SET NULL",  # deleting an admin account (RODO) must not fail
        ),
        sa.CheckConstraint("rate_to_uah > 0", name="ck_exchange_rates_rate_positive"),
        sa.CheckConstraint("currency <> 'UAH'", name="ck_exchange_rates_not_base_currency"),
        sa.CheckConstraint("source IN ('manual', 'nbu')", name="ck_exchange_rates_source_valid"),
    )
    op.execute(
        """
        CREATE TRIGGER trg_exchange_rates_set_updated_at
        BEFORE UPDATE ON exchange_rates
        FOR EACH ROW EXECUTE FUNCTION set_updated_at()
        """
    )


def downgrade() -> None:
    op.drop_table("exchange_rates")  # drops its trigger too
    # 'EUR' stays in the currency enum: PostgreSQL cannot drop an enum value
