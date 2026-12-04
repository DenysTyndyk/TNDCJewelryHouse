from datetime import datetime, timedelta, timezone

from app.core.config import settings
from app.models.enums import EventType
from app.models.telemetry import UserEvent
from scripts import anonymize_events

TOKEN = "retention-script-session-0001"


def test_script_anonymises_events_older_than_history_window(db_session, monkeypatch):
    now = datetime.now(timezone.utc)
    days = settings.reco_history_days
    old = UserEvent(session_token="old-" + TOKEN, event_type=EventType.ProductView,
                    created_at=now - timedelta(days=days + 1))
    fresh = UserEvent(session_token="new-" + TOKEN, event_type=EventType.ProductView,
                      created_at=now - timedelta(days=days - 1))
    db_session.add_all([old, fresh])
    db_session.flush()
    old_id, fresh_id = old.id, fresh.id

    monkeypatch.setattr(anonymize_events, "get_session", lambda: db_session)
    anonymize_events.main()

    assert db_session.get(UserEvent, old_id).session_token is None
    assert db_session.get(UserEvent, fresh_id).session_token == "new-" + TOKEN