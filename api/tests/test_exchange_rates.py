from decimal import Decimal

import httpx
import pytest

from app.models.enums import Role
from app.services import exchange_rate_service as svc
from tests.test_admin_catalog import _auth

URL = "/admin/exchange-rates"
BODY = {"rate_to_uah": "10.5", "source": "manual"}


def _nbu(payload):
    """Fake httpx.get returning `payload` as the NBU JSON response."""
    def fake_get(url, timeout):
        return httpx.Response(200, json=payload, request=httpx.Request("GET", url))
    return fake_get


# —— access control ——

def test_put_requires_token(client):
    assert client.put(f"{URL}/PLN", json=BODY).status_code == 401


@pytest.mark.parametrize("role", [Role.User, Role.Manager])
def test_non_admin_forbidden(client, db_session, role):
    headers = _auth(db_session, role)
    assert client.put(f"{URL}/PLN", json=BODY, headers=headers).status_code == 403
    assert client.get(f"{URL}/market", headers=headers).status_code == 403


# —— validation ——

def test_zero_rate_rejected(client, db_session):
    headers = _auth(db_session, Role.Admin)
    resp = client.put(f"{URL}/PLN", json={**BODY, "rate_to_uah": "0"}, headers=headers)
    assert resp.status_code == 422


def test_base_currency_rejected(client, db_session):
    headers = _auth(db_session, Role.Admin)
    assert client.put(f"{URL}/UAH", json=BODY, headers=headers).status_code == 422


# —— upsert ——

def test_put_creates_then_updates(client, db_session):
    headers = _auth(db_session, Role.Admin)
    assert client.put(f"{URL}/PLN", json=BODY, headers=headers).status_code == 200
    resp = client.put(f"{URL}/PLN", json={"rate_to_uah": "10.7", "source": "nbu"}, headers=headers)
    assert resp.status_code == 200

    rows = [r for r in client.get("/exchange-rates").json() if r["currency"] == "PLN"]
    assert len(rows) == 1  # updated, not duplicated
    assert Decimal(rows[0]["rate_to_uah"]) == Decimal("10.7")
    assert rows[0]["source"] == "nbu"



def test_market_parses_nbu_and_saves_nothing(client, db_session, monkeypatch):
    monkeypatch.setattr(svc.httpx, "get", _nbu([
        {"cc": "PLN", "rate": 10.23456},
        {"cc": "USD", "rate": 41.5},
        {"cc": "EUR", "rate": 45},
        {"cc": "GBP", "rate": 52.1},  
    ]))
    before = client.get("/exchange-rates").json()

    resp = client.get(f"{URL}/market", headers=_auth(db_session, Role.Admin))

    assert resp.status_code == 200
    rates = {r["currency"]: Decimal(r["rate_to_uah"]) for r in resp.json()}
    assert rates == {"PLN": Decimal("10.2346"), "USD": Decimal("41.5"), "EUR": Decimal("45")}
    assert client.get("/exchange-rates").json() == before


def _timeout(url, timeout):
    raise httpx.ConnectTimeout("timed out")


@pytest.mark.parametrize("fake_get", [
    _timeout,
    _nbu([{"cc": "PLN", "rate": 10.2}]),   # USD/EUR missing
    _nbu({"error": "unexpected"}),          # not a list
])
def test_market_returns_502_when_nbu_fails(client, db_session, monkeypatch, fake_get):
    monkeypatch.setattr(svc.httpx, "get", fake_get)
    resp = client.get(f"{URL}/market", headers=_auth(db_session, Role.Admin))
    assert resp.status_code == 502