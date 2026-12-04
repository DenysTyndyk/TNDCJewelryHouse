from decimal import Decimal

from app.models.catalog import Gemstone
from app.models.enums import Role
from app.services import admin_catalog_service as svc
from tests.test_admin_catalog import _auth, _png


def _make_product(client, h, slug: str) -> tuple[int, int]:
    """Draft product with uk name and two variants priced 12000 / 9000 UAH, stock 2 + 3."""
    cat = client.post("/admin/categories", headers=h, json={"slug": f"{slug}-cat"}).json()
    pid = client.post("/admin/products", headers=h, json={"category_id": cat["id"], "slug": slug}).json()["id"]
    client.put(f"/admin/products/{pid}/translations/uk", headers=h, json={"name": f"Назва {slug}"})
    for i, (price, stock) in enumerate([("12000", 2), ("9000", 3)]):
        vid = client.post(f"/admin/products/{pid}/variants", headers=h, json={
            "sku": f"{slug}-{i}".upper(), "base_price": price, "stock_quantity": stock,
        }).json()["id"]
        client.put(f"/admin/variants/{vid}/price", headers=h, json={"price": price})
    return pid, cat["id"]


def _upload(client, h, pid, primary=False) -> dict:
    r = client.post(f"/admin/products/{pid}/images", headers=h,
                    files={"file": ("x.png", _png(), "image/png")}, data={"is_primary": str(primary).lower()})
    assert r.status_code == 201, r.text
    return r.json()


# —— access ——

def test_reads_forbidden_for_user(client, db_session):
    h = _auth(db_session, Role.User)
    assert client.get("/admin/products", headers=h).status_code == 403
    assert client.get("/admin/gemstones", headers=h).status_code == 403


# —— list ——

def test_list_includes_drafts_with_aggregates(client, db_session):
    h = _auth(db_session, Role.Manager)
    pid, cat_id = _make_product(client, h, "a3-draft-ring")

    body = client.get("/admin/products", headers=h, params={"category_id": cat_id}).json()

    assert body["total"] == 1 and body["page_size"] == 20
    item = body["items"][0]
    assert item["id"] == pid
    assert item["published_at"] is None            # draft is listed
    assert item["name"] == "Назва a3-draft-ring"
    assert Decimal(item["min_price_uah"]) == Decimal("9000")
    assert item["stock_total"] == 5
    assert item["image"] is None


def test_list_search_and_pagination(client, db_session):
    h = _auth(db_session, Role.Manager)
    pid, cat_id = _make_product(client, h, "a3-search-ring")

    by_slug = client.get("/admin/products", headers=h, params={"q": "A3-SEARCH"}).json()
    assert pid in [i["id"] for i in by_slug["items"]]          # case-insensitive
    by_name = client.get("/admin/products", headers=h, params={"q": "назва a3-search"}).json()
    assert pid in [i["id"] for i in by_name["items"]]
    assert client.get("/admin/products", headers=h, params={"q": "a3%ring"}).json()["total"] == 0  # % is literal

    far = client.get("/admin/products", headers=h, params={"category_id": cat_id, "page": 2}).json()
    assert far["items"] == [] and far["total"] == 1
    assert client.get("/admin/products", headers=h, params={"page": 0}).status_code == 422


def test_list_filters_by_status(client, db_session):
    h = _auth(db_session, Role.Manager)
    pid, cat_id = _make_product(client, h, "a3-status-ring")

    def ids(status):
        r = client.get("/admin/products", headers=h, params={"category_id": cat_id, "status": status})
        return [i["id"] for i in r.json()["items"]]

    assert ids("draft") == [pid] and ids("published") == []
    client.patch(f"/admin/products/{pid}", headers=h, json={"published_at": "2026-01-01T00:00:00Z"})
    assert ids("draft") == [] and ids("published") == [pid]
    assert client.get("/admin/products", headers=h, params={"status": "hidden"}).status_code == 422


# —— detail ——

def test_detail_has_everything_for_the_form(client, db_session, tmp_path, monkeypatch):
    monkeypatch.setattr(svc, "MEDIA_DIR", tmp_path)
    h = _auth(db_session, Role.Manager)
    pid, _ = _make_product(client, h, "a3-detail-ring")
    gem = Gemstone(slug="a3-test-ruby", name="Ruby")
    db_session.add(gem)
    db_session.flush()
    client.post(f"/admin/products/{pid}/gemstones", headers=h, json={"gemstone_id": gem.id})
    _upload(client, h, pid, primary=True)

    r = client.get(f"/admin/products/{pid}", headers=h)

    assert r.status_code == 200, r.text
    d = r.json()
    assert [t["locale"] for t in d["translations"]] == ["uk"]
    assert len(d["variants"]) == 2
    assert all(len(v["prices"]) == 1 and v["prices"][0]["currency"] == "UAH" for v in d["variants"])
    assert d["images"][0]["url"].endswith("-800.webp")
    assert d["gemstones"][0]["gemstone_id"] == gem.id
    assert client.get("/admin/products/999999999", headers=h).status_code == 404


def test_gemstones_dictionary(client, db_session):
    db_session.add(Gemstone(slug="a3-test-emerald", name="Emerald"))
    db_session.flush()
    body = client.get("/admin/gemstones", headers=_auth(db_session, Role.Manager)).json()
    assert "a3-test-emerald" in [g["slug"] for g in body]


# —— PATCH image ——

def test_patch_image_moves_primary_and_edits_fields(client, db_session, tmp_path, monkeypatch):
    monkeypatch.setattr(svc, "MEDIA_DIR", tmp_path)
    h = _auth(db_session, Role.Manager)
    pid, _ = _make_product(client, h, "a3-image-ring")
    first = _upload(client, h, pid, primary=True)
    second = _upload(client, h, pid)

    r = client.patch(f"/admin/images/{second['id']}", headers=h,
                     json={"is_primary": True, "alt_text": "Каблучка збоку", "sort_order": 1})

    assert r.status_code == 200, r.text
    assert r.json()["alt_text"] == "Каблучка збоку" and r.json()["url"]
    primary = {i["id"]: i["is_primary"] for i in client.get(f"/admin/products/{pid}", headers=h).json()["images"]}
    assert primary == {first["id"]: False, second["id"]: True}   # exactly one primary

    assert client.patch(f"/admin/images/{second['id']}", headers=h, json={"is_primary": None}).status_code == 422
    assert client.patch("/admin/images/999999999", headers=h, json={"sort_order": 2}).status_code == 404