import { useEffect, useState } from 'react';
import { getMarketRates, setRate } from '../../api/adminApi';
import { useAuth } from '../../context/authContext';
import { useCurrency } from '../../context/currencyContext';
import { useLanguage } from '../../context/languageContext';
import type { Currency, ExchangeRate } from '../../types';
import { useAction } from './adminUtils';

const FOREIGN: Currency[] = ['PLN', 'USD', 'EUR']; // every Currency except the base UAH
type Source = ExchangeRate['source'];
type Draft = { rate: string; source: Source };

function AdminRates() {
  const { accessToken } = useAuth();
  const { t } = useLanguage();
  const { rates, reloadRates } = useCurrency();
  const { error, busy, run } = useAction();
  const [drafts, setDrafts] = useState<Record<string, Draft>>({});
  const [done, setDone] = useState(false);

  const saved = (c: Currency) => rates.find((r) => r.currency === c);

  // Form starts from what is saved; refilled after every save (rates come from the shared context)
  useEffect(() => {
    setDrafts(Object.fromEntries(FOREIGN.map((c) => {
      const r = rates.find((x) => x.currency === c);
      return [c, { rate: r?.rate_to_uah ?? '', source: r?.source ?? 'manual' }];
    })));
  }, [rates]);

  // Typing a rate by hand makes it "manual", even right after fetching from NBU
  const edit = (c: Currency, rate: string) => setDrafts({ ...drafts, [c]: { rate, source: 'manual' } });

  function fetchNbu() {
    if (!accessToken) return;
    setDone(false);
    run(async () => {
      const market = await getMarketRates(accessToken); // fills the form only; nothing is saved
      setDrafts((d) => ({
        ...d,
        ...Object.fromEntries(market.map((m) => [m.currency, { rate: m.rate_to_uah, source: 'nbu' as Source }])),
      }));
    });
  }

  const isChanged = (c: Currency) => {
    const d = drafts[c];
    const s = saved(c);
    if (!d || d.rate === '') return false;
    return !s || Number(d.rate) !== Number(s.rate_to_uah) || d.source !== s.source;
  };

  function save(e: React.FormEvent) {
    e.preventDefault();
    if (!accessToken) return;
    setDone(false);
    run(async () => {
      try {
        for (const c of FOREIGN.filter(isChanged)) {
          await setRate(accessToken, c, { rate_to_uah: drafts[c].rate, source: drafts[c].source });
        }
        setDone(true);
      } finally {
        await reloadRates(); // header and price previews switch to the new rates right away
      }
    });
  }

  const preview = (rate: string) => {
    const n = Number(rate);
    return n > 0 ? Math.round(1000 / n).toLocaleString() : '—';
  };

  return (
    <form onSubmit={save}>
      <div className="admin-row">
        <h1 className="section__title">{t('admin.rates')}</h1>
        <button className="btn btn--ghost" type="button" disabled={busy} onClick={fetchNbu}>{t('admin.fetchNbu')}</button>
      </div>
      <p className="admin-hint">{t('admin.ratesHint')}</p>

      <table className="admin-table">
        <thead>
          <tr>
            <th>{t('admin.currency')}</th>
            <th>{t('admin.savedRate')}</th>
            <th>{t('admin.newRate')}</th>
            <th>{t('admin.source')}</th>
            <th>1000 UAH ≈</th>
          </tr>
        </thead>
        <tbody>
          {FOREIGN.map((c) => {
            const s = saved(c);
            const d = drafts[c] ?? { rate: '', source: 'manual' };
            return (
              <tr key={c}>
                <td>{c}</td>
                <td>
                  {s ? (
                    <>
                      {s.rate_to_uah} UAH
                      <div className="admin-hint">
                        {t(`admin.source_${s.source}`)} · {new Date(s.updated_at).toLocaleString()}
                      </div>
                    </>
                  ) : (
                    <span className="admin-hint">{t('admin.notSet')}</span>
                  )}
                </td>
                <td>
                  <input
                    aria-label={`${t('admin.newRate')} ${c}`}
                    type="number" min="0.0001" step="0.0001"
                    value={d.rate} onChange={(e) => edit(c, e.target.value)}
                  />
                </td>
                <td>{t(`admin.source_${d.source}`)}{isChanged(c) ? ' •' : ''}</td>
                <td>{d.rate ? `${preview(d.rate)} ${c}` : '—'}</td>
              </tr>
            );
          })}
        </tbody>
      </table>

      {error && <p className="auth-form__error">{error}</p>}
      {done && <p className="admin-hint">{t('admin.savedOk')}</p>}
      <div className="btn-group">
        <button className="btn btn--primary" type="submit" disabled={busy || !FOREIGN.some(isChanged)}>
          {t('admin.save')}
        </button>
      </div>
    </form>
  );
}

export default AdminRates;
