from typing import Annotated

from fastapi import APIRouter, Depends, Header, Query, Response, status
from sqlalchemy.orm import Session

from app.dependencies import get_current_user, get_db
from app.routers.cart import CartOwner, get_cart_owner
from app.repositories import search_repository
from app.schemas.catalog import Locale
from app.schemas.search import SavedSearchIn, SavedSearchOut, SearchOut, SearchParams, SuggestOut
from app.services import catalog_service, telemetry_service
from app.services.search import service as search_service

router = APIRouter(tags=["search"])

SUGGEST_LIMIT = 6
RECENT_LIMIT = 10
SAVED_LIMIT = 10

ConsentHeader = Annotated[
    str | None, Header(alias=telemetry_service.TRACKING_CONSENT_HEADER, max_length=16)
]


@router.get("/search/suggest", response_model=list[SuggestOut], summary="Header autocomplete by product name (not logged)")
def suggest(
    q: str = Query(min_length=2, max_length=100),
    locale: Locale | None = None,
    accept_language: str | None = Header(default=None),
    db: Session = Depends(get_db),
):
    # A separate endpoint: /search on every keystroke would flood search_queries analytics.
    rows = search_repository.suggest(
        db, q.strip(), catalog_service.resolve_locale(locale, accept_language), SUGGEST_LIMIT
    )
    return [SuggestOut(slug=r.slug, name=r.name) for r in rows]


@router.get("/search/recent", response_model=list[str], summary="Owner's recent distinct queries, newest first (needs consent)")
def recent_searches(
    owner: CartOwner = Depends(get_cart_owner),
    x_tracking_consent: ConsentHeader = None,
    db: Session = Depends(get_db),
):
    if not telemetry_service.tracking_allowed(db, owner.user_id, x_tracking_consent):
        return []
    return search_repository.recent_queries(
        db, user_id=owner.user_id, session_token=owner.session_token, limit=RECENT_LIMIT
    )


@router.delete(
    "/search/recent", status_code=status.HTTP_204_NO_CONTENT, response_class=Response,
    summary="Remove a query from the owner's history (rows are anonymized, not deleted)",
)
def forget_recent_search(
    q: str = Query(min_length=1, max_length=200),
    owner: CartOwner = Depends(get_cart_owner),
    db: Session = Depends(get_db),
):
    search_repository.forget_query(
        db, user_id=owner.user_id, session_token=owner.session_token,
        query_text=search_service.normalize_query(q),
    )
    db.commit()


@router.get("/search/saved", response_model=list[SavedSearchOut], summary="Saved queries of the signed-in user")
def list_saved_searches(user=Depends(get_current_user), db: Session = Depends(get_db)):
    return search_repository.list_saved(db, user.id)


@router.post(
    "/search/saved", response_model=SavedSearchOut, status_code=status.HTTP_201_CREATED,
    summary="Save a query (saving it again returns the existing entry); only the newest 10 are kept",
)
def save_search(payload: SavedSearchIn, user=Depends(get_current_user), db: Session = Depends(get_db)):
    saved = search_repository.save_query(db, user.id, search_service.normalize_query(payload.q), SAVED_LIMIT)
    db.commit()
    return saved


@router.delete("/search/saved/{saved_id}", status_code=status.HTTP_204_NO_CONTENT, response_class=Response,
               summary="Remove a saved query")
def delete_saved_search(saved_id: int, user=Depends(get_current_user), db: Session = Depends(get_db)):
    search_repository.delete_saved(db, user.id, saved_id)
    db.commit()


@router.get("/search", response_model=SearchOut, summary="Product search: lexical, semantic or hybrid (RRF)")
def search(
    params: Annotated[SearchParams, Query()],
    owner: CartOwner = Depends(get_cart_owner),
    x_tracking_consent: str | None = Header(
        default=None, alias=telemetry_service.TRACKING_CONSENT_HEADER, max_length=16
    ),
    db: Session = Depends(get_db),
):
    tracking = telemetry_service.tracking_allowed(db, owner.user_id, x_tracking_consent)
    result = search_service.search(
        db, params.q, params.mode, params, owner.locale,
        offset=params.offset,
        user_id=owner.user_id,
        session_token=owner.session_token,
        tracking=tracking,
    )
    db.commit()  
    return SearchOut(
        mode_used=result.mode_used,
        total=result.total,
        items=catalog_service.product_cards(db, result.ids, owner.locale),
    )