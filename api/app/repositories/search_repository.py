from sqlalchemy import and_, delete, func, select, text, update
from sqlalchemy.dialects.postgresql import insert
from sqlalchemy.orm import Session

from app.core.config import settings
from app.models.telemetry import SavedSearch, SearchQuery
from app.models.catalog import Product, ProductEmbedding, ProductTranslation
from app.repositories.catalog_repository import IS_PUBLISHED

SEMANTIC_POOL = 300

LEXICAL_SQL = text("""
    SELECT p.id
    FROM products p, websearch_to_tsquery('tndc_search', :q) AS query
    WHERE p.search_vector @@ query
    ORDER BY ts_rank_cd(p.search_vector, query) DESC, p.id
    LIMIT :limit
""")

SEMANTIC_SQL = text("""
    SELECT product_id
    FROM (
        SELECT product_id, embedding <=> CAST(:qvec AS vector) AS distance
        FROM product_embeddings
        WHERE model_name = :model
        ORDER BY embedding <=> CAST(:qvec AS vector)
        LIMIT :pool
    ) nearest
    GROUP BY product_id
    ORDER BY min(distance), product_id
    LIMIT :limit
""")

def _vector_literal(vec: list[float]) -> str:
    return "[" + ",".join(str(float(x)) for x in vec) + "]"

def lexical(db: Session, q: str, limit: int = 100) -> list[int]:
    return list(db.scalars(LEXICAL_SQL, {"q": q, "limit": limit}))

def semantic(db: Session, qvec: list[float], limit: int = 100) -> list[int]:
    db.execute(text(f"SET LOCAL hnsw.ef_search = {SEMANTIC_POOL}"))
    params = {
        "qvec": _vector_literal(qvec),
        "model": settings.embedding_model,
        "pool": SEMANTIC_POOL,
        "limit": limit,
    }
    return list(db.scalars(SEMANTIC_SQL, params))

def cached_query_embedding(db: Session, normalized_q: str) -> list[float] | None:
    stmt = (
        select(SearchQuery.query_embedding)
        .where(
            SearchQuery.query_text == normalized_q,
            SearchQuery.query_embedding.is_not(None),
        )
        .order_by(SearchQuery.created_at.desc(), SearchQuery.id.desc())
        .limit(1)
    )
    vec = db.scalar(stmt)
    return None if vec is None else [float(x) for x in vec]

def similar_by_vector(db: Session, product_id: int, limit: int = 100) -> list[int]:
    source = db.scalar(
        select(ProductEmbedding.embedding).where(
            ProductEmbedding.product_id == product_id,
            ProductEmbedding.locale == "uk",
            ProductEmbedding.model_name == settings.embedding_model,
        )
    )
    if source is None:
        return []
    ranked = semantic(db, [float(x) for x in source], limit + 1)
    return [pid for pid in ranked if pid != product_id][:limit]


def suggest(db: Session, q: str, locale: str, limit: int) -> list:
    """Header autocomplete: product names containing q. Not logged to search_queries."""
    # shortcut: ILIKE '%q%' is a seq scan; add a pg_trgm GIN index if the catalog grows past a few thousand rows.
    stmt = (
        select(Product.slug, ProductTranslation.name)
        .join(ProductTranslation, and_(ProductTranslation.product_id == Product.id, ProductTranslation.locale == locale))
        .where(IS_PUBLISHED, ProductTranslation.name.icontains(q, autoescape=True))
        .order_by(func.length(ProductTranslation.name), Product.id)
        .limit(limit)
    )
    return db.execute(stmt).all()


def _owned_by(user_id: int | None, session_token: str | None):
    # A logged-in owner is matched by account: guest searches are linked to it at login.
    if user_id is not None:
        return SearchQuery.user_id == user_id
    return SearchQuery.session_token == session_token


def recent_queries(db: Session, *, user_id: int | None, session_token: str | None, limit: int) -> list[str]:
    """Distinct query texts of one owner, most recently searched first."""
    stmt = (
        select(SearchQuery.query_text)
        .where(_owned_by(user_id, session_token))
        .group_by(SearchQuery.query_text)
        # max(id) breaks ties: rows from one transaction share the same now()
        .order_by(func.max(SearchQuery.created_at).desc(), func.max(SearchQuery.id).desc())
        .limit(limit)
    )
    return list(db.scalars(stmt))


def forget_query(db: Session, *, user_id: int | None, session_token: str | None, query_text: str) -> None:
    """Remove a query from the owner's history by detaching it; analytics keep the anonymous rows."""
    db.execute(
        update(SearchQuery)
        .where(_owned_by(user_id, session_token), SearchQuery.query_text == query_text)
        .values(user_id=None, session_token=None)
    )


def list_saved(db: Session, user_id: int) -> list[SavedSearch]:
    stmt = (
        select(SavedSearch)
        .where(SavedSearch.user_id == user_id)
        .order_by(SavedSearch.created_at.desc(), SavedSearch.id.desc())
    )
    return list(db.scalars(stmt))


def save_query(db: Session, user_id: int, query_text: str, limit: int) -> SavedSearch:
    """Idempotent: saving the same text again returns the existing row. Keeps only the newest `limit`."""
    db.execute(
        insert(SavedSearch)
        .values(user_id=user_id, query_text=query_text)
        .on_conflict_do_nothing(index_elements=["user_id", "query_text"])
    )
    newest = (
        select(SavedSearch.id)
        .where(SavedSearch.user_id == user_id)
        .order_by(SavedSearch.created_at.desc(), SavedSearch.id.desc())
        .limit(limit)
    )
    db.execute(delete(SavedSearch).where(SavedSearch.user_id == user_id, SavedSearch.id.not_in(newest)))
    return db.scalars(
        select(SavedSearch).where(SavedSearch.user_id == user_id, SavedSearch.query_text == query_text)
    ).one()


def delete_saved(db: Session, user_id: int, saved_id: int) -> None:
    db.execute(delete(SavedSearch).where(SavedSearch.id == saved_id, SavedSearch.user_id == user_id))