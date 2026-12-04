from sqlalchemy.orm import Session

from app.models.enums import EventType
from app.repositories import favorite_repository as repo
from app.repositories import recommendation_repository as reco_repo
from app.schemas.catalog import ProductListItem
from app.schemas.telemetry import EventIn
from app.services import catalog_service, telemetry_service
from app.services.recommendation import engine

class FavoriteProductNotFoundError(Exception):
    pass

def add(db: Session, user_id: int, product_id: int) -> None:
    if not repo.is_published(db, product_id):
        raise FavoriteProductNotFoundError(product_id)
    inserted = repo.add(db, user_id, product_id)
    if inserted and telemetry_service.tracking_allowed(db, user_id, None):
        telemetry_service.record_events(
            db, [EventIn(event_type=EventType.AddToFavorites, product_id=product_id, source="favorites")],
            user_id=user_id, session_token=None,
        )
    reco_repo.cache_drop_owner(db, engine.owner_key(user_id, None))
    db.commit()

def remove(db: Session, user_id: int, product_id: int) -> None:
    repo.remove(db, user_id, product_id)
    reco_repo.cache_drop_owner(db, engine.owner_key(user_id, None))
    db.commit()

def list_ids(db: Session, user_id: int) -> list[int]:
    return repo.list_product_ids(db, user_id)

def list_cards(db: Session, user_id: int, locale: str) -> list[ProductListItem]:
    return catalog_service.product_cards(db, repo.list_product_ids(db, user_id), locale)