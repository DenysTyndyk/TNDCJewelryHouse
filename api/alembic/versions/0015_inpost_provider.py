"""InPost (Paczkomat) delivery: new delivery_provider value + its shipping method

The enum value is added in an autocommit block: PostgreSQL refuses to use a value added
in the same transaction, and the INSERT below needs it.
Downgrade removes only the shipping method: PostgreSQL cannot drop an enum value.

Revision ID: 0015
Revises: 0014
"""
from typing import Sequence, Union

from alembic import op

revision: str = "0015"
down_revision: Union[str, None] = "0014"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    with op.get_context().autocommit_block():
        op.execute("ALTER TYPE delivery_provider ADD VALUE IF NOT EXISTS 'InPost'")

    op.execute(
        """
        INSERT INTO shipping_methods
            (provider, name, cost, currency, free_from_amount, delivery_days_min, delivery_days_max, is_active)
        SELECT 'InPost', 'InPost — Paczkomat', 250.00, 'UAH', 3000.00, 3, 7, true
        WHERE NOT EXISTS (SELECT 1 FROM shipping_methods WHERE provider = 'InPost')
        """
    )


def downgrade() -> None:
    op.execute("DELETE FROM shipping_methods WHERE provider = 'InPost'")
