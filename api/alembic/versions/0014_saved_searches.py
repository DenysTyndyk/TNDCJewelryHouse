"""saved_searches: queries a user pinned so they outlive the search history

Kept apart from search_queries on purpose: that table is an analytics log whose rows are
anonymized after the retention period or on consent withdrawal, while a saved query is an
explicit user action and must stay until the user removes it.

Revision ID: 0014
Revises: 0013
"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa

revision: str = "0014"
down_revision: Union[str, None] = "0013"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.create_table(
        "saved_searches",
        sa.Column("id", sa.BigInteger(), primary_key=True),
        sa.Column("user_id", sa.BigInteger(), sa.ForeignKey("users.id", ondelete="CASCADE"), nullable=False),
        sa.Column("query_text", sa.String(500), nullable=False),
        sa.Column("created_at", sa.DateTime(), server_default=sa.func.now(), nullable=False),
    )
    op.create_index("uq_saved_searches_user_query", "saved_searches", ["user_id", "query_text"], unique=True)

    # Same owner policy as the other user-owned tables in 0011; grants come from its default privileges.
    op.execute("ALTER TABLE saved_searches ENABLE ROW LEVEL SECURITY")
    op.execute("ALTER TABLE saved_searches FORCE ROW LEVEL SECURITY")
    op.execute(
        """
        CREATE POLICY saved_searches_owner ON saved_searches
        USING (user_id = rls_user_id() OR rls_role() = 'system')
        WITH CHECK (user_id = rls_user_id() OR rls_role() = 'system')
        """
    )


def downgrade() -> None:
    op.drop_table("saved_searches")
