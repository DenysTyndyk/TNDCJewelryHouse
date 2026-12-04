import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { listProducts } from '../../api/adminApi';
import { listCategories } from '../../api/catalogApi';
import { useAuth } from '../../context/authContext';
import { useLanguage } from '../../context/languageContext';
import type { AdminProductPage } from '../../types';
import { flattenCategories, isPublished, type CategoryOption } from './adminUtils';

type Status = '' | 'published' | 'draft';

function AdminProducts() {
  const { accessToken } = useAuth();
  const { t, language } = useLanguage();
  const [categories, setCategories] = useState<CategoryOption[]>([]);
  const [search, setSearch] = useState(''); // what is typed
  const [q, setQ] = useState('');           // what is applied: on submit, not on every key
  const [categoryId, setCategoryId] = useState('');
  const [status, setStatus] = useState<Status>('');
  const [page, setPage] = useState(1);
  const [data, setData] = useState<AdminProductPage | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    listCategories(language).then((tree) => setCategories(flattenCategories(tree))).catch(() => setCategories([]));
  }, [language]);

  useEffect(() => {
    if (!accessToken) return;
    let active = true; // ignore a slow response that arrives after the filters changed
    listProducts(accessToken, {
      q,
      category_id: categoryId ? Number(categoryId) : undefined,
      status: status || undefined,
      page,
    })
      .then((d) => { if (active) { setData(d); setError(null); } })
      .catch((err) => { if (active) setError(err.message); });
    return () => { active = false; };
  }, [accessToken, q, categoryId, status, page]);

  const categoryName = (id: number) => categories.find((c) => c.id === id)?.name ?? `#${id}`;
  const pages = data ? Math.max(1, Math.ceil(data.total / data.page_size)) : 1;

  return (
    <section>
      <div className="admin-row">
        <h1 className="section__title">{t('admin.products')}</h1>
        <Link className="btn btn--primary" to="/admin/products/new">{t('admin.newProduct')}</Link>
      </div>

      <form className="admin-row" onSubmit={(e) => { e.preventDefault(); setPage(1); setQ(search.trim()); }}>
        <div className="field">
          <label htmlFor="admin-q">{t('admin.search')}</label>
          <input id="admin-q" maxLength={100} value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <div className="field">
          <label htmlFor="admin-cat">{t('admin.category')}</label>
          <select id="admin-cat" value={categoryId} onChange={(e) => { setPage(1); setCategoryId(e.target.value); }}>
            <option value="">{t('admin.all')}</option>
            {categories.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
          </select>
        </div>
        <div className="field">
          <label htmlFor="admin-status">{t('admin.status')}</label>
          <select id="admin-status" value={status} onChange={(e) => { setPage(1); setStatus(e.target.value as Status); }}>
            <option value="">{t('admin.all')}</option>
            <option value="published">{t('admin.published')}</option>
            <option value="draft">{t('admin.draft')}</option>
          </select>
        </div>
        <button className="btn btn--ghost" type="submit">{t('admin.search')}</button>
      </form>

      {error && <p className="auth-form__error">{error}</p>}
      {!data && !error && <p className="admin-hint">{t('admin.loading')}</p>}
      {data && data.items.length === 0 && <p className="admin-hint">{t('admin.empty')}</p>}

      {data && data.items.length > 0 && (
        <table className="admin-table">
          <thead>
            <tr>
              <th>{t('admin.photo')}</th>
              <th>{t('admin.name')}</th>
              <th>{t('admin.category')}</th>
              <th>{t('admin.status')}</th>
              <th>{t('admin.price')}</th>
              <th>{t('admin.stock')}</th>
            </tr>
          </thead>
          <tbody>
            {data.items.map((p) => (
              <tr key={p.id}>
                <td>{p.image ? <img src={p.image.url} alt={p.image.alt_text ?? ''} /> : '—'}</td>
                <td>
                  <Link to={`/admin/products/${p.id}`}>{p.name ?? p.slug}</Link>
                  <div className="admin-hint">{p.slug}</div>
                </td>
                <td>{categoryName(p.category_id)}</td>
                <td>{isPublished(p.published_at) ? t('admin.published') : t('admin.draft')}</td>
                <td>{p.min_price_uah ? `${p.min_price_uah} UAH` : '—'}</td>
                <td>{p.stock_total}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {pages > 1 && (
        <div className="admin-row">
          <button className="btn btn--ghost" type="button" disabled={page <= 1} onClick={() => setPage(page - 1)}>
            {t('admin.prev')}
          </button>
          <span>{page} / {pages}</span>
          <button className="btn btn--ghost" type="button" disabled={page >= pages} onClick={() => setPage(page + 1)}>
            {t('admin.next')}
          </button>
        </div>
      )}
    </section>
  );
}

export default AdminProducts;
