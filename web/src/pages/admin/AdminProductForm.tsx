import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { createProduct, deleteProduct, getProduct, updateProduct, type ApiError } from '../../api/adminApi';
import { listCategories, listExchangeRates } from '../../api/catalogApi';
import { useAuth } from '../../context/authContext';
import { useLanguage } from '../../context/languageContext';
import type { AdminProductDetail, ExchangeRate } from '../../types';
import { flattenCategories, isPublished, useAction, type CategoryOption } from './adminUtils';
import TranslationsSection from './TranslationsSection';
import VariantsSection from './VariantsSection';
import ImagesSection from './ImagesSection';
import GemstonesSection from './GemstonesSection';

function AdminProductForm() {
  const { id } = useParams(); // undefined on /admin/products/new
  const productId = id ? Number(id) : null;
  const navigate = useNavigate();
  const { accessToken } = useAuth();
  const { t, language } = useLanguage();
  const { error, setError, busy, run } = useAction();
  const [product, setProduct] = useState<AdminProductDetail | null>(null);
  const [categories, setCategories] = useState<CategoryOption[]>([]);
  const [rates, setRates] = useState<ExchangeRate[]>([]);
  const [categoryId, setCategoryId] = useState('');
  const [slug, setSlug] = useState('');
  const [featured, setFeatured] = useState(false);

  // Sections call this after every change, so the page always shows what is in the DB
  const reload = useCallback(async () => {
    if (!accessToken) return;
    if (!productId) { // /new: also clears state left from a previously opened product
      setProduct(null); setCategoryId(''); setSlug(''); setFeatured(false);
      return;
    }
    const p = await getProduct(accessToken, productId);
    setProduct(p);
    setCategoryId(String(p.category_id));
    setSlug(p.slug);
    setFeatured(p.is_featured);
  }, [accessToken, productId]);

  useEffect(() => {
    reload().catch((err) => setError(err.message));
  }, [reload, setError]);

  useEffect(() => {
    listCategories(language).then((tree) => setCategories(flattenCategories(tree))).catch(() => setCategories([]));
    listExchangeRates().then(setRates).catch(() => setRates([])); // preview only; the form works without it
  }, [language]);

  function saveBasics(e: React.FormEvent) {
    e.preventDefault();
    if (!accessToken) return;
    const body = { category_id: Number(categoryId), slug: slug.trim(), is_featured: featured };
    run(async () => {
      if (product) {
        await updateProduct(accessToken, product.id, body);
        await reload();
      } else {
        const created = await createProduct(accessToken, { ...body, published_at: null }); // a new product starts as a draft
        navigate(`/admin/products/${created.id}`, { replace: true });
      }
    });
  }

  function togglePublished() {
    if (!accessToken || !product) return;
    const published_at = isPublished(product.published_at) ? null : new Date().toISOString();
    run(async () => {
      await updateProduct(accessToken, product.id, { published_at });
      await reload();
    });
  }

  async function remove() {
    if (!accessToken || !product || !window.confirm(t('admin.confirmDelete'))) return;
    try {
      await deleteProduct(accessToken, product.id);
      navigate('/admin/products');
    } catch (err) {
      // 409: the product is in orders and must stay; unpublishing hides it from the store
      setError((err as ApiError).status === 409 ? t('admin.deleteConflict') : (err as Error).message);
    }
  }

  if (productId && !product && !error) return <p className="admin-hint">{t('admin.loading')}</p>;

  return (
    <section>
      <Link to="/admin/products">← {t('admin.backToList')}</Link>
      <h1 className="section__title">
        {product ? `${t('admin.editProduct')}: ${product.slug}` : t('admin.newProduct')}
      </h1>

      <form className="admin-card" onSubmit={saveBasics}>
        <h2>{t('admin.basics')}</h2>
        <div className="admin-row">
          <div className="field">
            <label htmlFor="p-category">{t('admin.category')}</label>
            <select id="p-category" required value={categoryId} onChange={(e) => setCategoryId(e.target.value)}>
              <option value="" disabled>—</option>
              {categories.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
            </select>
          </div>
          <div className="field">
            <label htmlFor="p-slug">{t('admin.slug')}</label>
            <input
              id="p-slug" required maxLength={160} pattern="[a-z0-9]+(-[a-z0-9]+)*"
              value={slug} onChange={(e) => setSlug(e.target.value)}
            />
          </div>
        </div>
        <label className="admin-check">
          <input type="checkbox" checked={featured} onChange={(e) => setFeatured(e.target.checked)} />
          {t('admin.featured')}
        </label>
        {product && (
          <p className="admin-hint">
            {t('admin.status')}: {isPublished(product.published_at) ? t('admin.published') : t('admin.draft')}
          </p>
        )}
        {error && <p className="auth-form__error">{error}</p>}
        <div className="btn-group">
          <button className="btn btn--primary" type="submit" disabled={busy}>
            {product ? t('admin.save') : t('admin.create')}
          </button>
          {product && (
            <>
              <button className="btn btn--ghost" type="button" disabled={busy} onClick={togglePublished}>
                {isPublished(product.published_at) ? t('admin.unpublish') : t('admin.publish')}
              </button>
              <button className="btn btn--ghost" type="button" disabled={busy} onClick={remove}>
                {t('admin.delete')}
              </button>
            </>
          )}
        </div>
      </form>

      {product && accessToken ? (
        <>
          <TranslationsSection token={accessToken} product={product} onSaved={reload} />
          <VariantsSection token={accessToken} product={product} rates={rates} onSaved={reload} />
          <ImagesSection token={accessToken} product={product} onSaved={reload} />
          <GemstonesSection token={accessToken} product={product} onSaved={reload} />
        </>
      ) : (
        <p className="admin-hint">{t('admin.createFirst')}</p>
      )}
    </section>
  );
}

export default AdminProductForm;
