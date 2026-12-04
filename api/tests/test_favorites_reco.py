from tests.test_favorites import _published, _user


def test_favorites_alone_switch_to_hybrid_and_are_hidden(client, db_session):
    _, h = _user(db_session, "fav.reco@example.com", consent=True)
    ring = _published(db_session, "fav-reco-ring")
    assert client.get("/recommendations/for-you", headers=h).json()["algorithm"] == "popularity"

    client.put(f"/favorites/{ring.id}", headers=h)  
    out = client.get("/recommendations/for-you", headers=h).json()
    assert out["algorithm"] == "hybrid"
    assert ring.id not in [i["id"] for i in out["items"]]


def test_without_consent_favorites_are_ignored(client, db_session):
    _, h = _user(db_session, "fav.noconsent@example.com", consent=False)
    ring = _published(db_session, "fav-reco-ring-2")
    client.put(f"/favorites/{ring.id}", headers=h)
    assert client.get("/recommendations/for-you", headers=h).json()["algorithm"] == "popularity"