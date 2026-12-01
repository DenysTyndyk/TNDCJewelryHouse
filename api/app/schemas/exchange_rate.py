from datetime import datetime
from decimal import Decimal
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field

from app.models.enums import Currency

RateSource = Literal["manual", "nbu"]


class ExchangeRateIn(BaseModel):
    rate_to_uah: Decimal = Field(gt=0, max_digits=12, decimal_places=4)
    source: RateSource


class ExchangeRateOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    currency: Currency
    rate_to_uah: Decimal
    source: RateSource
    updated_at: datetime


class MarketRateOut(BaseModel):
    currency: Currency
    rate_to_uah: Decimal