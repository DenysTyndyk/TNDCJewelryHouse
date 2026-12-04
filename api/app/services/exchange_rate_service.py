from decimal import Decimal

import httpx
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.catalog import ExchangeRate
from app.models.enums import Currency

NBU_URL = "https://bank.gov.ua/NBUStatService/v1/statdirectory/exchange?json"
FOREIGN = [c for c in Currency if c is not Currency.UAH]


class NbuUnavailable(Exception):
    """NBU is down, timed out or returned an unexpected payload; the admin enters the rate manually."""


def list_rates(db: Session) -> list[ExchangeRate]:
    return list(db.scalars(select(ExchangeRate).order_by(ExchangeRate.currency)))


def set_rate(db: Session, currency: Currency, rate_to_uah: Decimal, source: str, admin_id: int) -> ExchangeRate:
    rate = db.get(ExchangeRate, currency)
    if rate is None:
        rate = ExchangeRate(currency=currency)
        db.add(rate)
    rate.rate_to_uah = rate_to_uah
    rate.source = source
    rate.updated_by = admin_id
    db.commit()
    db.refresh(rate)  
    return rate


def fetch_nbu_rates(timeout: float = 5.0) -> list[dict]:
    try:
        response = httpx.get(NBU_URL, timeout=timeout)
        response.raise_for_status()
        by_code = {row["cc"]: row["rate"] for row in response.json()}
        return [
            {"currency": c, "rate_to_uah": round(Decimal(str(by_code[c.value])), 4)}
            for c in FOREIGN
        ]
    except (httpx.HTTPError, ValueError, KeyError, TypeError, ArithmeticError) as exc:
        raise NbuUnavailable(str(exc)) from exc