import '../styles/site.css';
import { useEffect, useState } from 'react';
import {
  deleteSavedSearch,
  forgetRecentSearch,
  getRecentSearches,
  getSavedSearches,
  saveSearch,
} from '../api/searchApi';
import { useAuth } from '../context/authContext';
import { useLanguage } from '../context/languageContext';
import { useTracking } from '../context/trackingContext';
import type { SavedSearch } from '../types';

type Props = {
  onPick: (query: string) => void; // runs the picked query
};

export default function SearchHistory({ onPick }: Props) {
  const { t } = useLanguage();
  const { accessToken } = useAuth();
  const { canTrack } = useTracking();
  const [recent, setRecent] = useState<string[]>([]);
  const [saved, setSaved] = useState<SavedSearch[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    // Without consent there is no history to show, so it is not even requested.
    if (canTrack) {
      getRecentSearches(accessToken, canTrack)
        .then((list) => active && setRecent(list))
        .catch(() => active && setRecent([]));
    } else {
      setRecent([]);
    }
    if (accessToken) {
      getSavedSearches(accessToken)
        .then((list) => active && setSaved(list))
        .catch(() => active && setSaved([]));
    } else {
      setSaved([]);
    }
    return () => { active = false; };
  }, [accessToken, canTrack]);

  const fail = () => setError(t('search.historyError'));

  const forget = (text: string) =>
    forgetRecentSearch(text, accessToken)
      .then(() => setRecent((prev) => prev.filter((x) => x !== text)))
      .catch(fail);

  const save = (text: string) => {
    if (!accessToken) return;
    // Re-read the list: the server may have dropped the oldest entry to stay within its limit.
    saveSearch(text, accessToken)
      .then(() => getSavedSearches(accessToken))
      .then(setSaved)
      .catch(fail);
  };

  const unsave = (id: number) => {
    if (!accessToken) return;
    deleteSavedSearch(id, accessToken)
      .then(() => setSaved((prev) => prev.filter((s) => s.id !== id)))
      .catch(fail);
  };

  const savedTexts = new Set(saved.map((s) => s.query_text));

  return (
    <>
      {saved.length > 0 && (
        <div className="search-history">
          <h2 className="search-history__title">{t('search.saved')}</h2>
          <ul className="search-history__list">
            {saved.map((s) => (
              <li key={s.id} className="search-history__item">
                <button type="button" className="search-history__query" onClick={() => onPick(s.query_text)}>
                  {s.query_text}
                </button>
                <button type="button" className="search-history__action" aria-label={t('search.unsave')} title={t('search.unsave')} onClick={() => unsave(s.id)}>
                  ✕
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
      {recent.length > 0 && (
        <div className="search-history">
          <h2 className="search-history__title">{t('search.recent')}</h2>
          <ul className="search-history__list">
            {recent.map((text) => (
              <li key={text} className="search-history__item">
                <button type="button" className="search-history__query" onClick={() => onPick(text)}>
                  {text}
                </button>
                {/* Saving needs an account: a guest token is temporary. */}
                {accessToken && (
                  <button
                    type="button"
                    className="search-history__action"
                    aria-label={t('search.save')}
                    aria-pressed={savedTexts.has(text)}
                    title={t('search.save')}
                    disabled={savedTexts.has(text)}
                    onClick={() => save(text)}
                  >
                    {savedTexts.has(text) ? '★' : '☆'}
                  </button>
                )}
                <button type="button" className="search-history__action" aria-label={t('search.forget')} title={t('search.forget')} onClick={() => forget(text)}>
                  ✕
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
      {error && <p role="alert">{error}</p>}
    </>
  );
}
