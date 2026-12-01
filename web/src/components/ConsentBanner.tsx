import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../context/languageContext';
import { useTracking } from '../context/trackingContext';
import type { Consents } from '../types';

function ConsentBanner() {
  const { consents, ready, settingsOpen } = useTracking();
  if (!ready || (consents !== null && !settingsOpen)) return null;
  // key remounts the panel, so toggles start from the saved choice each time the footer opens it.
  return <ConsentPanel key={String(settingsOpen)} startCustomizing={settingsOpen} initial={consents} />;
}

function ConsentPanel({ startCustomizing, initial }: { startCustomizing: boolean; initial: Consents | null }) {
  const { setConsents, closeSettings } = useTracking();
  const { t } = useLanguage();
  const [customizing, setCustomizing] = useState(startCustomizing);
  const [analytics, setAnalytics] = useState(initial?.analytics ?? false);
  const [marketing, setMarketing] = useState(initial?.marketing ?? false);
  const [error, setError] = useState(false);

  async function save(value: Consents) {
    setError(false);
    try {
      await setConsents(value);
    } catch {
      setError(true);
    }
  }

  return (
    <div className="consent-banner" role="dialog" aria-labelledby="consent-title">
      <h2 id="consent-title" className="consent-banner__title">{t('consent.title')}</h2>
      <p>
        {t('consent.text')} <Link to="/privacy">{t('consent.privacyLink')}</Link>
      </p>

      {customizing && (
        <fieldset className="consent-banner__options">
          <legend className="consent-banner__title">{t('consent.customize')}</legend>
          <label>
            <input type="checkbox" checked disabled /> {t('consent.necessary')}
          </label>
          <p className="consent-banner__hint">{t('consent.necessaryHint')}</p>
          <label>
            <input type="checkbox" checked={analytics} onChange={(e) => setAnalytics(e.target.checked)} />{' '}
            {t('consent.analytics')}
          </label>
          <p className="consent-banner__hint">{t('consent.analyticsHint')}</p>
          <label>
            <input type="checkbox" checked={marketing} onChange={(e) => setMarketing(e.target.checked)} />{' '}
            {t('consent.marketing')}
          </label>
          <p className="consent-banner__hint">{t('consent.marketingHint')}</p>
        </fieldset>
      )}

      {error && <p role="alert">{t('consent.saveError')}</p>}

      <div className="consent-banner__actions">
        {initial !== null && (
          <button type="button" className="btn btn--ghost" onClick={closeSettings}>{t('consent.close')}</button>
        )}
        <button type="button" className="btn btn--ghost" onClick={() => save({ analytics: false, marketing: false })}>
          {t('consent.declineAll')}
        </button>
        {customizing ? (
          <button type="button" className="btn btn--ghost" onClick={() => save({ analytics, marketing })}>
            {t('consent.save')}
          </button>
        ) : (
          <button type="button" className="btn btn--ghost" onClick={() => setCustomizing(true)}>
            {t('consent.customize')}
          </button>
        )}
        <button type="button" className="btn btn--ghost" onClick={() => save({ analytics: true, marketing: true })}>
          {t('consent.acceptAll')}
        </button>
      </div>
    </div>
  );
}

export default ConsentBanner;