from sqlalchemy import delete, select
from sqlalchemy.dialects.postgresql import insert
from sqlalchemy.orm import Session

from app.models.catalog import Product
from app.models.commerce import Favorite
from app.repositories.catalog_repository import IS_PUBLISHED

def list_product_ids(db: Session, user_id: int) -> list[int]:
    stmt = select(Favorite.product_id).where(Favorite.user_id == user_id).order_by(Favorite.created_at.desc())
    return list(db.scalars(stmt))

def is_published(db: Session, product_id: int) -> bool:
    return db.scalar(select(Product.id).where(Product.id == product_id, IS_PUBLISHED)) is not None

def add(db: Session, user_id: int, product_id: int) -> bool:
    stmt = (
        insert(Favorite)
        .values(user_id=user_id, product_id=product_id)
        .on_conflict_do_nothing(index_elements=["user_id", "product_id"])
    )
    return db.execute(stmt).rowcount == 1

def remove(db: Session, user_id: int, product_id: int) -> None:
    db.execute(delete(Favorite).where(Favorite.user_id == user_id, Favorite.product_id == product_id))