"""Exchange rates API (D9). Reading is public; changing rates is Admin only."""
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.dependencies import get_db, require_role
from app.models.enums import Currency, Role
from app.schemas.exchange_rate import ExchangeRateIn, ExchangeRateOut, MarketRateOut
from app.services import exchange_rate_service as svc

require_admin = require_role(Role.Admin)

public_router = APIRouter(prefix="/exchange-rates", tags=["exchange-rates"])

admin_router = APIRouter(
    prefix="/admin/exchange-rates",
    tags=["admin"],
    dependencies=[Depends(require_admin)],
)


@public_router.get("", response_model=list[ExchangeRateOut])
def list_rates(db: Session = Depends(get_db)):
    return svc.list_rates(db)


@admin_router.get("/market", response_model=list[MarketRateOut])
def market_rates():
    try:
        return svc.fetch_nbu_rates()
    except svc.NbuUnavailable:
        raise HTTPException(status.HTTP_502_BAD_GATEWAY, "Could not fetch NBU rates, enter the rate manually")


@admin_router.put("/{currency}", response_model=ExchangeRateOut)
def set_rate(currency: Currency, payload: ExchangeRateIn, db: Session = Depends(get_db), admin=Depends(require_admin)):
    if currency is Currency.UAH:
        raise HTTPException(status.HTTP_422_UNPROCESSABLE_ENTITY, "UAH is the base currency")
    return svc.set_rate(db, currency, payload.rate_to_uah, payload.source, admin.id)