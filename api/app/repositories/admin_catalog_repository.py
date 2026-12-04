"""Data access for the admin catalog. Commits are done by the service."""
from sqlalchemy import and_, func, or_, select, update
from sqlalchemy.orm import Session

from app.models.catalog import (
    CategoryTranslation, Product, ProductImage, ProductTranslation, ProductVariant, VariantPrice,
)
from app.models.enums import Currency
from app.repositories.catalog_repository import IS_PUBLISHED

def upsert_product_translation(db: Session, product_id: int, locale: str, data: dict) -> ProductTranslation:
    tr = db.scalar(
        select(ProductTranslation).where(
            ProductTranslation.product_id == product_id, ProductTranslation.locale == locale
        )
    )
    if tr is None:
        tr = ProductTranslation(product_id=product_id, locale=locale)
        db.add(tr)
    for field, value in data.items():
        setattr(tr, field, value)
    return tr


def upsert_category_translation(db: Session, category_id: int, locale: str, data: dict) -> CategoryTranslation:
    tr = db.scalar(
        select(CategoryTranslation).where(
            CategoryTranslation.category_id == category_id, CategoryTranslation.locale == locale
        )
    )
    if tr is None:
        tr = CategoryTranslation(category_id=category_id, locale=locale)
        db.add(tr)
    for field, value in data.items():
        setattr(tr, field, value)
    return tr


def get_price(db: Session, variant_id: int, currency: Currency) -> VariantPrice | None:
    return db.scalar(
        select(VariantPrice).where(VariantPrice.variant_id == variant_id, VariantPrice.currency == currency)
    )


def list_image_keys(db: Session, product_id: int) -> list[str]:
    return list(db.scalars(select(ProductImage.storage_key).where(ProductImage.product_id == product_id)))


def clear_primary_image(db: Session, product_id: int) -> None:
    db.execute(
        update(ProductImage)
        .where(ProductImage.product_id == product_id, ProductImage.is_primary)
        .values(is_primary=False)
    )

def list_products(
    db: Session, q: str | None, category_id: int | None, publication: str | None, limit: int, offset: int
):
    """Admin list incl. drafts: uk name, min UAH price, total stock. Returns (rows, total)."""
    # One row per variant at most: (variant_id, currency) is unique in variant_prices
    offers = (
        select(
            ProductVariant.product_id,
            func.min(VariantPrice.price).label("min_price_uah"),
            func.sum(ProductVariant.stock_quantity).label("stock_total"),
        )
        .outerjoin(
            VariantPrice,
            and_(VariantPrice.variant_id == ProductVariant.id, VariantPrice.currency == Currency.UAH),
        )
        .group_by(ProductVariant.product_id)
        .subquery()
    )
    stmt = (
        select(
            Product.id,
            Product.slug,
            ProductTranslation.name.label("name"),
            Product.category_id,
            Product.published_at,
            offers.c.min_price_uah,
            func.coalesce(offers.c.stock_total, 0).label("stock_total"),
        )
        .outerjoin(
            ProductTranslation,
            and_(ProductTranslation.product_id == Product.id, ProductTranslation.locale == "uk"),
        )
        .outerjoin(offers, offers.c.product_id == Product.id)
    )
    if category_id is not None:
        stmt = stmt.where(Product.category_id == category_id)
    # Same rule as the storefront: a future published_at is still a draft
    if publication == "published":
        stmt = stmt.where(IS_PUBLISHED)
    elif publication == "draft":
        stmt = stmt.where(~IS_PUBLISHED)
    if q:
        stmt = stmt.where(or_(
            Product.slug.icontains(q, autoescape=True),
            ProductTranslation.name.icontains(q, autoescape=True),
        ))
    total = db.scalar(select(func.count()).select_from(stmt.subquery()))
    rows = db.execute(stmt.order_by(Product.id.desc()).limit(limit).offset(offset)).all()
    return rows, total


def list_by_product(db: Session, model, product_id: int, *order_by):
    """All rows of `model` for one product (translations, variants, images, gemstone links)."""
    stmt = select(model).where(model.product_id == product_id).order_by(*(order_by or (model.id,)))
    return list(db.scalars(stmt))


def list_prices(db: Session, variant_ids: list[int]) -> list[VariantPrice]:
    return list(db.scalars(select(VariantPrice).where(VariantPrice.variant_id.in_(variant_ids))))
