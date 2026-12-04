from fastapi import APIRouter, Depends, Header, HTTPException, Response, status
from sqlalchemy.orm import Session

from app.dependencies import get_current_user, get_db
from app.schemas.catalog import Locale, ProductListItem
from app.services import favorite_service
from app.services.catalog_service import resolve_locale

router = APIRouter(prefix="/favorites", tags=["favorites"])

@router.get("", response_model=list[ProductListItem], summary="Favourite products as catalog cards")
def list_favorites(
    locale: Locale | None = None,
    accept_language: str | None = Header(default=None),
    user=Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return favorite_service.list_cards(db, user.id, resolve_locale(locale, accept_language))
@router.get("/ids", response_model=list[int], summary="Favourite product ids (for heart icons)")
def list_favorite_ids(user=Depends(get_current_user), db: Session = Depends(get_db)):
    return favorite_service.list_ids(db, user.id)


@router.put("/{product_id}", status_code=status.HTTP_204_NO_CONTENT, response_class=Response)
def add_favorite(product_id: int, user=Depends(get_current_user), db: Session = Depends(get_db)):
    try:
         favorite_service.add(db, user.id, product_id)
    except favorite_service.FavoriteProductNotFoundError:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Product not found") from None


@router.delete("/{product_id}", status_code=status.HTTP_204_NO_CONTENT, response_class=Response)
def remove_favorite(product_id: int, user=Depends(get_current_user), db: Session = Depends(get_db)):
    favorite_service.remove(db, user.id, product_id)