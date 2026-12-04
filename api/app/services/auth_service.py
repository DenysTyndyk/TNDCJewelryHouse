from datetime import datetime, timedelta, timezone
from sqlalchemy.orm import Session
import logging
from app.repositories import order_repository
from app.models.enums import BLOCKED_STATUSES, UserStatus
from app.models.user import User
from app.core.config import settings
from app.services import cart_service,telemetry_service
from app.core.security import (
    DUMMY_PASSWORD_HASH,
    create_access_token,
    generate_refresh_token,
    hash_password,
    hash_refresh_token,
    verify_password,
    verify_legacy_password,
)
from app.repositories import user_repository as repo
from app.schemas.auth import UserResponse
from app.repositories import telemetry_repository

class AuthError(Exception):
    pass

logger = logging.getLogger(__name__)
LOGIN_FAILED = "Invalid email or password, or the account is temporarily locked"

def get_me(db: Session, user: User) -> UserResponse:
    profile = repo.get_profile(db, user.id)
    me = UserResponse.model_validate(user)
    if profile is not None:
        me.preferred_language = profile.preferred_language
        me.consent_analytics = profile.consent_analytics
        me.consent_updated_at = profile.consent_updated_at
        me.consent_marketing = profile.consent_marketing
        me.show_home_for_you = profile.show_home_for_you
        me.show_home_recent = profile.show_home_recent
        me.show_home_popular = profile.show_home_popular
    return me

def set_consents(db: Session, user: User, analytics: bool, marketing: bool) -> UserResponse:
    profile = repo.get_profile(db, user.id)
    if profile is None:
        profile = repo.create_user_profile(db, user.id, None, None)
    changed = (profile.consent_analytics, profile.consent_marketing) != (analytics, marketing)
    if changed or profile.consent_updated_at is None:
        if profile.consent_analytics and not analytics:
            telemetry_repository.anonymize_user_events(db, user.id)
        profile.consent_analytics = analytics
        profile.consent_marketing = marketing
        profile.consent_updated_at = datetime.now(timezone.utc)
    db.commit()
    return get_me(db, user)
def delete_account(db: Session, user: User, password: str) -> None:
    if not (verify_password(password, user.password_hash)
            or verify_legacy_password(password, user.password_hash)):
        raise AuthError("Invalid password")
    tokens = order_repository.session_tokens_of_user(db, user.id)
    telemetry_repository.anonymize_user_events(db, user.id, tokens)
    db.delete(user)
    db.commit()


def set_preferences(db: Session, user: User, changes: dict) -> UserResponse:
    profile = repo.get_profile(db, user.id)
    if profile is None:
        profile = repo.create_user_profile(db, user.id, None, None)
    for field, value in changes.items():
        setattr(profile, field, value)
    db.commit()
    return get_me(db, user)

def register(db: Session, email: str, password: str, first_name: str | None, last_name: str | None, phone_number: str | None = None) -> None:
   if repo.get_by_email(db, email):
        return
   if phone_number and repo.get_by_phone_number(db, phone_number):
        return
   user = repo.create_user(db, email, password_hash=hash_password(password))
   repo.create_user_profile(db, user.id, first_name, last_name, phone_number)
   _issue_email_verification_token(db,user)
   db.commit()

def login(db: Session, email: str, password: str, cart_session: str | None = None) -> tuple[str, str, int]:
    user = repo.get_by_email(db, email, for_update=True)
    if user is None or user.status in BLOCKED_STATUSES or repo.is_locked(user):
        verify_password(password, DUMMY_PASSWORD_HASH)
        verify_legacy_password(password, DUMMY_PASSWORD_HASH)
        raise AuthError(LOGIN_FAILED)
    if not verify_password(password, user.password_hash):
        if not verify_legacy_password(password, user.password_hash):
            repo.register_failed_login(db, user)
            db.commit()
            raise AuthError(LOGIN_FAILED)
        repo.update_password(db, user, hash_password(password))
    
    repo.register_successful_login(db, user)
    access_token = create_access_token(user.id, user.role.value)
    refresh_token = _issue_refresh_token(db, user.id)
    if cart_session:
        _merge_guest_cart(db, cart_session, user.id)
        _link_guest_events(db, cart_session, user.id)

    db.commit()
    return access_token, refresh_token, user.id

def refresh(db: Session, raw_refresh_token: str) -> tuple[str, str]:
    token_hash = hash_refresh_token(raw_refresh_token)
    token = repo.get_refresh_token(db, token_hash, for_update=True)
    if token is None:
        raise AuthError("Invalid refresh token")
    if token.revoked_at is not None:
        grace = timedelta(seconds=settings.refresh_reuse_grace_seconds)
        if datetime.now(timezone.utc) - token.revoked_at > grace:
            repo.revoke_all_for_user(db, token.user_id)
            db.commit()
            raise AuthError("refresh token reuse detected")
        raise AuthError("Invalid refresh token")
    if token.expires_at < datetime.now(timezone.utc):
        raise AuthError("Refresh token has expired")

    user = repo.get_by_id(db, token.user_id)
    if user is None or user.status in BLOCKED_STATUSES:
        repo.revoke_all_for_user(db, token.user_id)
        db.commit()
        raise AuthError("Invalid refresh token")
    repo.revoke_refresh_token(db, token)
    access_token = create_access_token(user.id, user.role.value)
    new_refresh_token = _issue_refresh_token(db, user.id)
    db.commit()
    return access_token, new_refresh_token


def logout(db: Session, raw_refresh_token: str) -> None:
    token_hash = hash_refresh_token(raw_refresh_token)
    token = repo.get_refresh_token(db,token_hash)
    if token is not None:
       repo.revoke_refresh_token(db, token)
       db.commit()

def verify_email(db: Session, raw_token: str) -> None:
    token_hash = hash_refresh_token(raw_token)
    token = repo.get_email_verification_token(db, token_hash)
    if token is None or token.used_at is not None:
        raise AuthError("Invalid or already used verification token")
    if token.expires_at < datetime.now(timezone.utc):
        raise AuthError("Verification token has expired")
    repo.mark_email_verification_used(db, token)
    user = repo.get_by_id(db, token.user_id)
    user.status = UserStatus.Active
    user.email_verified_at = datetime.now(timezone.utc)
    db.commit()

def forgot_password(db: Session, email: str) -> None:
   user = repo.get_by_email(db,email)
   if user is not None:
      _issue_password_reset_token(db,user)
      db.commit()

def reset_password(db: Session, raw_token: str, new_password: str) -> None:
    token_hash = hash_refresh_token(raw_token)
    token = repo.get_password_reset_token(db, token_hash)
    if token is None or token.used_at is not None:
       raise AuthError("Invalid or already used reset token")
    if token.expires_at < datetime.now(timezone.utc):
       raise AuthError("Reset token has expired")
    repo.mark_password_reset_used(db, token)
    user = repo.get_by_id(db, token.user_id)
    if user is None:
        raise AuthError("Invalid or already used reset token")
    repo.update_password(db, user, hash_password(new_password))
    # The reset proves mailbox ownership, so lift the lockout left by the forgotten-password attempts.
    user.failed_login_attempts = 0
    user.locked_until = None
    repo.revoke_all_for_user(db, user.id)
    db.commit()

def _issue_refresh_token(db: Session, user_id: int) -> str:
   raw_token = generate_refresh_token()
   expires_at = datetime.now(timezone.utc) + timedelta(days=settings.refresh_token_expire_days)
   repo.store_refresh_token(db, user_id, hash_refresh_token(raw_token), expires_at)
   return raw_token

def _issue_email_verification_token(db: Session, user:User) ->  None:
    raw_token = generate_refresh_token()
    expires_at = datetime.now(timezone.utc) + timedelta(hours = settings.email_verification_token_expire_hours)
    repo.create_email_verification_token(db,user.id,hash_refresh_token(raw_token), expires_at)
    link = f"{settings.frontend_base_url}/verify-email?token={raw_token}"
    if settings.app_env == "dev":
        logging.getLogger("app").info("EMAIL_VERIFICATION_LINK user_id=%s link=%s", user.id, link)


def _issue_password_reset_token(db: Session, user: User) -> None:
    repo.invalidate_active_password_reset_tokens(db, user.id)
    raw_token = generate_refresh_token()
    expires_at = datetime.now(timezone.utc) + timedelta(minutes=settings.password_reset_token_expire_minutes)
    repo.create_password_reset_token(db, user.id, hash_refresh_token(raw_token), expires_at)
    link = f"{settings.frontend_base_url}/reset-password?token={raw_token}"
    if settings.app_env == "dev":
        logging.getLogger("app").info("PASSWORD_RESET_LINK user_id=%s link=%s", user.id, link)


def _merge_guest_cart(db: Session, cart_session: str, user_id: int) -> None:
    try:
        with db.begin_nested():
            dropped = cart_service.merge(db, cart_session, user_id)
        if dropped:
            logger.info("Guest cart merge dropped/reduced variants %s for user_id=%s", dropped, user_id)
    except Exception:
        logger.exception("Guest cart merge failed for user_id=%s", user_id)

def _link_guest_events(db: Session, cart_session: str, user_id: int) -> None:
    if not telemetry_service.tracking_allowed(db, user_id, None):
        return
    try:
        with db.begin_nested():
            telemetry_repository.link_guest_events(db, cart_session, user_id)
    except Exception:
        logger.exception("Guest events link failed for user_id=%s", user_id)