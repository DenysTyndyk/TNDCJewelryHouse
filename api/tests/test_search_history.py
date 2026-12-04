from app.core.security import create_access_token
from app.models.enums import SearchType
from app.models.telemetry import SearchQuery
from app.repositories import user_repository

GUEST = "search-history-guest-0001"
OTHER = "search-history-guest-0002"
CONSENT = {"X-Tracking-Consent": "granted"}


def _logged(db, text, token=GUEST):
    db.add(SearchQuery(query_text=text, search_type=SearchType("Lexical"), session_token=token))
    db.flush()


def _recent(client, token=GUEST, consent=True):
    headers = {"X-Cart-Session": token, **(CONSENT if consent else {})}
    resp = client.get("/search/recent", headers=headers)
    assert resp.status_code == 200
    return resp.json()


def _user(db, email):
    user = user_repository.create_user(db, email, "not-a-real-hash")
    db.flush()
    return {"Authorization": f"Bearer {create_access_token(user.id, 'User')}"}


def test_recent_is_distinct_newest_first_and_needs_consent(client, db_session):
    for text in ("каблучка", "кольє", "каблучка"):
        _logged(db_session, text)
    assert _recent(client) == ["каблучка", "кольє"]
    assert _recent(client, consent=False) == []


def test_forget_detaches_only_own_rows(client, db_session):
    _logged(db_session, "сережки")
    _logged(db_session, "сережки", token=OTHER)
    anonymous = db_session.query(SearchQuery).filter_by(query_text="сережки", session_token=None)
    before = anonymous.count()
    resp = client.delete("/search/recent", params={"q": "  Сережки "}, headers={"X-Cart-Session": GUEST})
    assert resp.status_code == 204
    assert _recent(client) == []
    assert _recent(client, token=OTHER) == ["сережки"]
    # Analytics keep the row, only without an owner.
    assert anonymous.count() == before + 1


def test_saved_is_idempotent_and_private(client, db_session):
    alice = _user(db_session, "saved.alice@example.com")
    bob = _user(db_session, "saved.bob@example.com")

    first = client.post("/search/saved", json={"q": " Золота Каблучка "}, headers=alice)
    again = client.post("/search/saved", json={"q": "золота каблучка"}, headers=alice)
    assert first.status_code == again.status_code == 201
    assert first.json() == again.json()
    assert first.json()["query_text"] == "золота каблучка"

    saved_id = first.json()["id"]
    assert client.get("/search/saved", headers=bob).json() == []
    client.delete(f"/search/saved/{saved_id}", headers=bob)  # someone else's id: no effect
    assert [s["id"] for s in client.get("/search/saved", headers=alice).json()] == [saved_id]

    assert client.delete(f"/search/saved/{saved_id}", headers=alice).status_code == 204
    assert client.get("/search/saved", headers=alice).json() == []


def test_saved_keeps_only_newest_ten(client, db_session):
    h = _user(db_session, "saved.limit@example.com")
    for i in range(11):
        assert client.post("/search/saved", json={"q": f"запит {i}"}, headers=h).status_code == 201
    texts = [s["query_text"] for s in client.get("/search/saved", headers=h).json()]
    assert len(texts) == 10
    assert "запит 0" not in texts and texts[0] == "запит 10"


def test_saved_requires_login(client):
    assert client.get("/search/saved").status_code == 401
    assert client.post("/search/saved", json={"q": "x"}).status_code == 401
