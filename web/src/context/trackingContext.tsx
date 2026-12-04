import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { sendEvents, type TrackEvent } from '../api/telemetryApi';
import { useAuth } from './authContext';
import type { Consents } from '../types';

export type Consent = 'granted' | 'denied' | null; // null = not decided yet → show the banner

type TrackingContextValue = {
  consents: Consents | null;
  ready: boolean;
  canTrack: boolean;
  settingsOpen: boolean;
  openSettings: () => void;
  closeSettings: () => void;
  setConsent: (value: 'granted' | 'denied') => Promise<void>;
  track: (event: TrackEvent) => void;
};

const CONSENT_VERSION = 1;
const CONSENT_KEY = 'consent';
const LEGACY_KEY = 'trackingConsent';
const FLUSH_INTERVAL_MS = 10_000;
const FLUSH_AT = 20;
const MAX_BATCH = 50;

type StoredConsent = Consents & { version: number; decidedAt: string };
function saveGuestConsents(value: Consents) {
  const stored: StoredConsent = { ...value, version: CONSENT_VERSION, decidedAt: new Date().toISOString() };
  try { localStorage.setItem(CONSENT_KEY, JSON.stringify(stored)); } catch { /* private mode: keep it for this tab */ }
}
function readGuestConsents(): Consents | null {
  try {
    const legacy = localStorage.getItem(LEGACY_KEY);
    if (legacy === 'granted' || legacy === 'denied') {
      saveGuestConsents({ analytics: legacy === 'granted', marketing: false });
      localStorage.removeItem(LEGACY_KEY);
    }
    const raw = localStorage.getItem(CONSENT_KEY);
    if (!raw) return null;
    const stored = JSON.parse(raw) as StoredConsent;
    if (stored.version !== CONSENT_VERSION) return null;
    return { analytics: stored.analytics === true, marketing: stored.marketing === true };
  } catch {
    return null; 
  }
}

const TrackingContext = createContext<TrackingContextValue | undefined>(undefined);

export const TrackingProvider = ({ children }: { children: React.ReactNode }) => {
  const { user, accessToken, loading, setConsents: saveAccountConsents } = useAuth();
  const [guestConsents, setGuestConsents] = useState<Consents | null>(readGuestConsents);
  const [settingsOpen, setSettingsOpen] = useState(false);

  const consents: Consents | null = user
    ? user.consent_updated_at ? { analytics: user.consent_analytics, marketing: user.consent_marketing } : null
    : guestConsents;
  const canTrack = !loading && consents?.analytics === true;

  const queue = useRef<TrackEvent[]>([]);

  const tokenRef = useRef(accessToken);
  tokenRef.current = accessToken; // the interval below must always use the current token

  const flush = useCallback((keepalive = false) => {
    if (queue.current.length === 0) return;
    const batch = queue.current.splice(0, MAX_BATCH);
    sendEvents(batch, tokenRef.current, keepalive).catch(() => { /* telemetry is best effort */ });
  }, []);

  // Withdrawal (or logout into an undecided state) drops anything not yet sent.
  useEffect(() => {
    if (!canTrack) queue.current = [];
  }, [canTrack]);

  useEffect(() => {
    const timer = setInterval(() => flush(), FLUSH_INTERVAL_MS);
    // visibilitychange is the reliable "user left" signal on mobile; pagehide covers desktop close.
    const onHidden = () => { if (document.visibilityState === 'hidden') flush(true); };
    const onPageHide = () => flush(true);
    document.addEventListener('visibilitychange', onHidden);
    window.addEventListener('pagehide', onPageHide);
    return () => {
      clearInterval(timer);
      document.removeEventListener('visibilitychange', onHidden);
      window.removeEventListener('pagehide', onPageHide);
    };
  }, [flush]);

  const track = useCallback((event: TrackEvent) => {
    if (!canTrack) return; // no consent → nothing is queued, not even in memory
    queue.current.push(event);
    if (queue.current.length >= FLUSH_AT) flush();
  }, [canTrack, flush]);

  async function setConsents(value: Consents) {
    if (user) {
      await saveAccountConsents(value);
    } else {
      saveGuestConsents(value);
      setGuestConsents(value);
    }
    setSettingsOpen(false);
  }

  return (
   <TrackingContext.Provider value={{
      consents, ready: !loading, canTrack, settingsOpen, setConsents, track,
      openSettings: () => setSettingsOpen(true),
      closeSettings: () => setSettingsOpen(false),
    }}>
      {children}
    </TrackingContext.Provider>
  );
};

export const useTracking = () => {
  const ctx = useContext(TrackingContext);
  if (!ctx) throw new Error('useTracking must be used within TrackingProvider');
  return ctx;
};
