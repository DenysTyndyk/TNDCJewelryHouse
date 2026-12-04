import { useEffect, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { useAuth } from '../context';
import { useLanguage } from '../context/languageContext';
import { useTracking } from '../context/trackingContext';
import { listOrders } from '../api/orderApi';
import type { Consents, HomeSections, Order } from '../types';
import '../styles/site.css';

function Account() {
  const { user, loading, signOut, accessToken, setHomeSections } = useAuth();
  const { t, language } = useLanguage();
  const { consents, setConsents } = useTracking();
  const [orders, setOrders] = useState<Order[] | null>(null);
  const [consentError, setConsentError] = useState<string | null>(null);
  const [homeError, setHomeError] = useState<string | null>(null);

  async function toggleHomeSection(key: keyof HomeSections, checked: boolean) {
    setHomeError(null);
    try {
      await setHomeSections({ [key]: checked });
    } catch {
      setHomeError(t('account.homeSaveError'));
    }
  }

  async function toggleConsent(key: keyof Consents, checked: boolean) {
    setConsentError(null);
    const current = consents ?? { analytics: false, marketing: false };
    try {
      await setConsents({ ...current, [key]: checked });
    } catch {
      setConsentError(t('consent.saveError'));
    }
  }

  useEffect(() => {
    if (!accessToken) return;
    let active = true;
    listOrders(accessToken)
      .then((list) => active && setOrders(list))
      .catch(() => active && setOrders([]));
    return () => { active = false; };
  }, [accessToken]);

  if (loading) {
    return (
      <main>
        <section className="section auth-section">
          <p className="auth-card__subtitle">{t('account.loading')}</p>
        </section>
      </main>
    );
  }
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return (
    <main>
      <section className="section auth-section">
        <div className="auth-card">
          <h1>{t('account.title')}</h1>
          <p className="auth-card__subtitle">{user.email}</p>

          <h2 className="account-section__title">{t('account.orders')}</h2>
          {orders === null ? (
            <p>{t('account.loading')}</p>
          ) : orders.length === 0 ? (
            <p>{t('account.noOrders')}</p>
          ) : (
            <ul className="order-list">
              {orders.map((o) => (
                <li key={o.order_number}>
                  <Link to={`/orders/${o.order_number}`}>{o.order_number}</Link>
                  <span>{new Date(o.created_at).toLocaleDateString(language)}</span>
                  <span className={`order-status order-status--${o.status}`}>{t(`order.status.${o.status}`)}</span>
                  <span>{o.currency} {o.total}</span>
                </li>
              ))}
            </ul>
          )}

          <h2 className="account-section__title">{t('consent.title')}</h2>
          <div className="settings-list">
            <label className="settings-toggle">
              <span>{t('consent.accountToggle')}</span>
              <input
                type="checkbox"
                role="switch"
                className="switch"
                checked={consents?.analytics ?? false}
                onChange={(e) => toggleConsent('analytics', e.target.checked)}
              />
            </label>
            <label className="settings-toggle">
              <span>{t('consent.accountMarketing')}</span>
              <input
                type="checkbox"
                role="switch"
                className="switch"
                checked={consents?.marketing ?? false}
                onChange={(e) => toggleConsent('marketing', e.target.checked)}
              />
            </label>
          </div>
          <p className="settings-note">{t('consent.withdrawNote')}</p>
          {consentError && <p role="alert" className="settings-note">{consentError}</p>}

          <h2 className="account-section__title">{t('account.homeTitle')}</h2>
          <div className="settings-list">
            <label className="settings-toggle">
              <span>{t('reco.forYou')}</span>
              <input
                type="checkbox"
                role="switch"
                className="switch"
                checked={user.show_home_for_you}
                onChange={(e) => toggleHomeSection('show_home_for_you', e.target.checked)}
              />
            </label>
            <label className="settings-toggle">
              <span>{t('reco.recent')}</span>
              <input
                type="checkbox"
                role="switch"
                className="switch"
                checked={user.show_home_recent}
                onChange={(e) => toggleHomeSection('show_home_recent', e.target.checked)}
              />
            </label>
            <label className="settings-toggle">
              <span>{t('reco.popular')}</span>
              <input
                type="checkbox"
                role="switch"
                className="switch"
                checked={user.show_home_popular}
                onChange={(e) => toggleHomeSection('show_home_popular', e.target.checked)}
              />
            </label>
          </div>
          {homeError && <p role="alert" className="settings-note">{homeError}</p>}

          <button className="btn btn--ghost account-signout" onClick={signOut}>
            {t('account.signOut')}
          </button>
        </div>
      </section>
    </main>
  );
}

export default Account;
