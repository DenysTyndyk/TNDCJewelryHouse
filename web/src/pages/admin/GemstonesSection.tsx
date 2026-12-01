import { useEffect, useState } from 'react';
import { addGemstone, listGemstones, removeGemstone } from '../../api/adminApi';
import { useLanguage } from '../../context/languageContext';
import type { Gemstone } from '../../types';
import { orNull, useAction, type SectionProps } from './adminUtils';

type StoneType = 'Natural' | 'LabGrown';

function GemstonesSection({ token, product, onSaved }: SectionProps) {
  const { t } = useLanguage();
  const { error, busy, run } = useAction();
  const [dictionary, setDictionary] = useState<Gemstone[]>([]);
  const [gemstoneId, setGemstoneId] = useState('');
  const [type, setType] = useState<StoneType>('Natural');
  const [quantity, setQuantity] = useState('1');
  const [carat, setCarat] = useState('');

  useEffect(() => {
    listGemstones(token).then(setDictionary).catch(() => setDictionary([]));
  }, [token]);

  const stoneName = (id: number) => dictionary.find((g) => g.id === id)?.name ?? `#${id}`;

  function add(e: React.FormEvent) {
    e.preventDefault();
    run(async () => {
      await addGemstone(token, product.id, {
        gemstone_id: Number(gemstoneId),
        gemstone_type: type,
        quantity: Number(quantity),
        carat: orNull(carat),
      });
      setGemstoneId('');
      setQuantity('1');
      setCarat('');
      await onSaved();
    });
  }

  const remove = (linkId: number) =>
    run(async () => { await removeGemstone(token, product.id, linkId); await onSaved(); });

  return (
    <section className="admin-card">
      <h2>{t('admin.gemstones')}</h2>

      {product.gemstones.length > 0 && (
        <table className="admin-table">
          <thead>
            <tr>
              <th>{t('admin.gemstone')}</th>
              <th>{t('admin.type')}</th>
              <th>{t('admin.quantity')}</th>
              <th>{t('admin.carat')}</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {product.gemstones.map((g) => (
              <tr key={g.id}>
                <td>{stoneName(g.gemstone_id)}</td>
                <td>{g.gemstone_type}</td>
                <td>{g.quantity}</td>
                <td>{g.carat ?? '—'}</td>
                <td>
                  <button className="btn btn--ghost" type="button" disabled={busy} onClick={() => remove(g.id)}>
                    {t('admin.remove')}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      <form className="admin-row" onSubmit={add}>
        <div className="field">
          <label htmlFor="gem-id">{t('admin.gemstone')}</label>
          <select id="gem-id" required value={gemstoneId} onChange={(e) => setGemstoneId(e.target.value)}>
            <option value="" disabled>—</option>
            {dictionary.map((g) => <option key={g.id} value={g.id}>{g.name}</option>)}
          </select>
        </div>
        <div className="field">
          <label htmlFor="gem-type">{t('admin.type')}</label>
          <select id="gem-type" value={type} onChange={(e) => setType(e.target.value as StoneType)}>
            <option value="Natural">Natural</option>
            <option value="LabGrown">LabGrown</option>
          </select>
        </div>
        <div className="field">
          <label htmlFor="gem-qty">{t('admin.quantity')}</label>
          <input id="gem-qty" type="number" min="1" step="1" required value={quantity} onChange={(e) => setQuantity(e.target.value)} />
        </div>
        <div className="field">
          <label htmlFor="gem-carat">{t('admin.carat')}</label>
          <input id="gem-carat" type="number" min="0.001" step="0.001" value={carat} onChange={(e) => setCarat(e.target.value)} />
        </div>
        <button className="btn btn--primary" type="submit" disabled={busy}>{t('admin.add')}</button>
      </form>
      {error && <p className="auth-form__error">{error}</p>}
    </section>
  );
}

export default GemstonesSection;
