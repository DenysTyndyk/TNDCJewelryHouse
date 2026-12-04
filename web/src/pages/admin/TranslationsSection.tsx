import { useEffect, useState } from 'react';
import { setTranslation } from '../../api/adminApi';
import { useLanguage } from '../../context/languageContext';
import type { AdminTranslation, Locale } from '../../types';
import { orNull, useAction, type SectionProps } from './adminUtils';

const LOCALES: Locale[] = ['uk', 'pl', 'en'];
type Draft = Omit<AdminTranslation, 'locale'>;
const EMPTY: Draft = { name: '', description: null, meta_title: null, meta_description: null };

function TranslationsSection({ token, product, onSaved }: SectionProps) {
  const { t } = useLanguage();
  const { error, busy, run } = useAction();
  const [locale, setLocale] = useState<Locale>('uk');
  const saved = product.translations.find((tr) => tr.locale === locale);
  // Locale is part of the key: two missing translations would otherwise give the same "null"
  const savedKey = JSON.stringify([locale, saved ?? null]);
  const [draft, setDraft] = useState<Draft>(EMPTY);

  // Reset only when the tab or the saved text really changed: saving another section
  // reloads the product, and that must not wipe what is being typed here
  useEffect(() => {
    const [, s] = JSON.parse(savedKey) as [Locale, AdminTranslation | null];
    setDraft(s ? { name: s.name, description: s.description, meta_title: s.meta_title, meta_description: s.meta_description } : EMPTY);
  }, [savedKey]);

  function save(e: React.FormEvent) {
    e.preventDefault();
    run(async () => {
      // meta_* are sent back unchanged: PUT replaces the whole translation
      await setTranslation(token, product.id, locale, {
        ...draft,
        name: draft.name.trim(),
        description: orNull(draft.description ?? ''),
      });
      await onSaved();
    });
  }

  const has = (l: Locale) => product.translations.some((tr) => tr.locale === l);

  return (
    <form className="admin-card" onSubmit={save}>
      <h2>{t('admin.translations')}</h2>
      <div className="btn-group" role="tablist">
        {LOCALES.map((l) => (
          <button
            key={l} type="button" role="tab" aria-selected={l === locale}
            className={`btn ${l === locale ? 'btn--primary' : 'btn--ghost'}`}
            onClick={() => setLocale(l)}
          >
            {l.toUpperCase()}{l === 'uk' ? ' *' : ''}{has(l) ? ' ✓' : ''}
          </button>
        ))}
      </div>
      {!has('uk') && <p className="admin-hint">{t('admin.ukRequired')}</p>}
      <div className="field">
        <label htmlFor="tr-name">{t('admin.name')}</label>
        <input
          id="tr-name" required maxLength={255}
          value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })}
        />
      </div>
      <div className="field">
        <label htmlFor="tr-desc">{t('admin.description')}</label>
        <textarea
          id="tr-desc"
          value={draft.description ?? ''} onChange={(e) => setDraft({ ...draft, description: e.target.value })}
        />
      </div>
      {error && <p className="auth-form__error">{error}</p>}
      <button className="btn btn--primary" type="submit" disabled={busy}>{t('admin.save')}</button>
    </form>
  );
}

export default TranslationsSection;
