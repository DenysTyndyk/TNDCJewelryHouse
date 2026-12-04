import { useEffect, useState } from 'react';
import { createVariant, deleteVariant, setPrice, updateVariant } from '../../api/adminApi';
import { useLanguage } from '../../context/languageContext';
import type { AdminVariant, ExchangeRate, MetalColor, MetalType } from '../../types';
import { formatPrice } from '../../utils/price';
import { fromLocalInput, orNull, toLocalInput, useAction, type SectionProps } from './adminUtils';

const METALS: MetalType[] = ['Gold', 'Silver', 'Platinum'];
const COLORS: MetalColor[] = ['White', 'Yellow', 'Rose', 'Bicolor'];
const FINENESS = [375, 500, 585, 750, 875, 925, 958, 999]; // same list as the DB check constraint

type Field = 'sku' | 'size' | 'metal_type' | 'metal_color' | 'fineness' | 'weight' | 'stock_quantity'
  | 'price' | 'sale_price' | 'sale_starts_at' | 'sale_ends_at';
type Form = Record<Field, string>; // inputs work with strings; converted on save

function toForm(v?: AdminVariant): Form {
  const p = v?.prices.find((x) => x.currency === 'UAH');
  return {
    sku: v?.sku ?? '',
    size: v?.size ?? '',
    metal_type: v?.metal_type ?? '',
    metal_color: v?.metal_color ?? '',
    fineness: v?.fineness?.toString() ?? '',
    weight: v?.weight ?? '',
    stock_quantity: String(v?.stock_quantity ?? 0),
    price: p?.price ?? '',
    sale_price: p?.sale_price ?? '',
    sale_starts_at: toLocalInput(p?.sale_starts_at ?? null),
    sale_ends_at: toLocalInput(p?.sale_ends_at ?? null),
  };
}

type RowProps = {
  token: string;
  productId: number;
  variant?: AdminVariant; // undefined = the "new variant" row
  rates: ExchangeRate[];
  onSaved: () => Promise<void>;
};

function VariantRow({ token, productId, variant, rates, onSaved }: RowProps) {
  const { t } = useLanguage();
  const { error, busy, run } = useAction();
  const initial = JSON.stringify(toForm(variant));
  const [form, setForm] = useState<Form>(() => JSON.parse(initial));
  const id = `v-${variant?.id ?? 'new'}`;

  // Same idea as in translations: reset only when the saved variant really changed
  useEffect(() => setForm(JSON.parse(initial)), [initial]);

  const set = (name: Field) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setForm({ ...form, [name]: e.target.value });

  function save(e: React.FormEvent) {
    e.preventDefault();
    const body = {
      sku: form.sku.trim(),
      size: orNull(form.size),
      length_mm: variant?.length_mm ?? null,
      weight: orNull(form.weight),
      metal_type: orNull(form.metal_type) as MetalType | null,
      metal_color: orNull(form.metal_color) as MetalColor | null,
      fineness: form.fineness ? Number(form.fineness) : null,
      base_price: form.price, // analytics only; kept equal to the UAH price
      stock_quantity: Number(form.stock_quantity),
    };
    const price = {
      price: form.price,
      sale_price: orNull(form.sale_price),
      sale_starts_at: fromLocalInput(form.sale_starts_at),
      sale_ends_at: fromLocalInput(form.sale_ends_at),
    };
    run(async () => {
      try {
        const saved = variant
          ? await updateVariant(token, variant.id, body)
          : await createVariant(token, productId, body);
        if (!variant) setForm(toForm()); // created: clear the row even if the price below fails, so a retry does not duplicate the SKU
        await setPrice(token, saved.id, price);
      } finally {
        await onSaved(); // show what was saved even when only the price failed
      }
    });
  }

  function remove() {
    if (!variant || !window.confirm(t('admin.confirmDelete'))) return;
    run(async () => {
      await deleteVariant(token, variant.id);
      await onSaved();
    });
  }

  const input = (name: Field, label: string, props: React.InputHTMLAttributes<HTMLInputElement> = {}) => (
    <div className="field">
      <label htmlFor={`${id}-${name}`}>{label}</label>
      <input id={`${id}-${name}`} value={form[name]} onChange={set(name)} {...props} />
    </div>
  );

  const select = (name: Field, label: string, options: (string | number)[]) => (
    <div className="field">
      <label htmlFor={`${id}-${name}`}>{label}</label>
      <select id={`${id}-${name}`} value={form[name]} onChange={set(name)}>
        <option value="">—</option>
        {options.map((o) => <option key={o} value={o}>{o}</option>)}
      </select>
    </div>
  );

  return (
    <form className="admin-card" onSubmit={save}>
      <div className="admin-row">
        {input('sku', 'SKU', { required: true, maxLength: 64 })}
        {input('size', t('admin.size'), { maxLength: 64 })}
        {select('metal_type', t('admin.metal'), METALS)}
        {select('metal_color', t('admin.color'), COLORS)}
        {select('fineness', t('admin.fineness'), FINENESS)}
        {input('weight', t('admin.weight'), { type: 'number', step: '0.001', min: '0.001' })}
        {input('stock_quantity', t('admin.stock'), { type: 'number', step: '1', min: '0', required: true })}
      </div>
      <div className="admin-row">
        {input('price', `${t('admin.price')}, UAH`, { type: 'number', step: '0.01', min: '0.01', required: true })}
        {input('sale_price', `${t('admin.salePrice')}, UAH`, { type: 'number', step: '0.01', min: '0.01' })}
        {input('sale_starts_at', t('admin.saleFrom'), { type: 'datetime-local' })}
        {input('sale_ends_at', t('admin.saleTo'), { type: 'datetime-local' })}
      </div>
      {form.price && rates.length > 0 && (
        <p className="admin-hint">{rates.map((r) => formatPrice(form.price, r.currency, rates)).join(' · ')}</p>
      )}
      {error && <p className="auth-form__error">{error}</p>}
      <div className="btn-group">
        <button className="btn btn--primary" type="submit" disabled={busy}>
          {variant ? t('admin.save') : t('admin.addVariant')}
        </button>
        {variant && (
          <button className="btn btn--ghost" type="button" disabled={busy} onClick={remove}>{t('admin.delete')}</button>
        )}
      </div>
    </form>
  );
}

function VariantsSection({ token, product, rates, onSaved }: SectionProps & { rates: ExchangeRate[] }) {
  const { t } = useLanguage();
  return (
    <section className="admin-card">
      <h2>{t('admin.variants')}</h2>
      {product.variants.map((v) => (
        <VariantRow key={v.id} token={token} productId={product.id} variant={v} rates={rates} onSaved={onSaved} />
      ))}
      <h3>{t('admin.addVariant')}</h3>
      <VariantRow token={token} productId={product.id} rates={rates} onSaved={onSaved} />
    </section>
  );
}

export default VariantsSection;
