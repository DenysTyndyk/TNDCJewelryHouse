from app.core.security import create_access_token, hash_password
from app.models.commerce import Favorite
from app.repositories import user_repository
from tests.test_recommendation_repository import _product, _variant


def _user(db, email="fav.test@example.com", consent=False):
    user = user_repository.create_user(db, email, hash_password("Correct-Horse-42"))
    profile = user_repository.create_user_profile(db, user.id, "Fav", "Test")
    db.flush()
    if consent:
        user_repository.get_profile(db, user.id).consent_analytics = True
        db.flush()
    return user, {"Authorization": f"Bearer {create_access_token(user.id, 'User')}"}


def _published(db, slug="fav-ring"):
    product = _product(db, slug)
    _variant(db, product, slug.upper(), "1000.00", 5)
    return product


def test_requires_login(client):
    assert client.put("/favorites/1").status_code == 401


def test_put_twice_keeps_one_row(client, db_session):
    user, h = _user(db_session)
    product = _published(db_session)
    assert client.put(f"/favorites/{product.id}", headers=h).status_code == 204
    assert client.put(f"/favorites/{product.id}", headers=h).status_code == 204
    assert db_session.query(Favorite).filter_by(user_id=user.id).count() == 1
    assert client.get("/favorites/ids", headers=h).json() == [product.id]
    assert [c["id"] for c in client.get("/favorites", headers=h).json()] == [product.id]


def test_delete_missing_is_204(client, db_session):
    _, h = _user(db_session)
    assert client.delete("/favorites/999999999", headers=h).status_code == 204


def test_unpublished_is_404(client, db_session):
    _, h = _user(db_session)
    hidden = _product(db_session, "fav-hidden", published=False)
    assert client.put(f"/favorites/{hidden.id}", headers=h).status_code == 404