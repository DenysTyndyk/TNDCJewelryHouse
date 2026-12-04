"""user_profiles: per-user switches for personal home page sections (on by default)

Revision ID: 0012
Revises: 0011
"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa

revision: str = "0012"
down_revision: Union[str, None] = "0011"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None

COLUMNS = ("show_home_for_you", "show_home_recent")


def upgrade() -> None:
    for name in COLUMNS:
        op.add_column(
            "user_profiles",
            sa.Column(name, sa.Boolean(), nullable=False, server_default=sa.text("true")),
        )


def downgrade() -> None:
    for name in COLUMNS:
        op.drop_column("user_profiles", name)
