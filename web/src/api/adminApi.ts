import { refresh, request } from './authApi';
import { toQuery } from './catalogApi';
import type {
  AdminImage, AdminPrice, AdminProduct, AdminProductDetail, AdminProductPage, AdminTranslation,
  AdminVariant, ExchangeRate, Gemstone, Locale, MarketRate, ProductGemstoneLink,
} from '../types';

export type ApiError = Error & { status?: number };

// Admin forms stay open for long: on 401 refresh the token once and retry, so a save is not lost.
// shortcut: the new token is not pushed back into authContext, so later calls refresh again; move this into authContext if it gets noisy
async function adminRequest<T>(path: string, accessToken: string, options: RequestInit = {}): Promise<T> {
  let status = 0;
  const call = (token: string) => request(
    path,
    { ...options, headers: { ...options.headers, Authorization: `Bearer ${token}` } },
    (res) => { status = res.status; },
  ).catch((err: Error) => { throw Object.assign(err, { status }); });
  try {
    return await call(accessToken);
  } catch (err) {
    if ((err as ApiError).status !== 401) throw err;
    const { access_token } = await refresh();
    return call(access_token);
  }
}

const json = (method: string, body?: unknown): RequestInit =>
  ({ method, body: body === undefined ? undefined : JSON.stringify(body) });

// --- products ---

export const listProducts = (
  token: string,
  params: { q?: string; category_id?: number; status?: 'published' | 'draft'; page?: number } = {},
) => adminRequest<AdminProductPage>(`/admin/products${toQuery(params)}`, token);

export const getProduct = (token: string, id: number) =>
  adminRequest<AdminProductDetail>(`/admin/products/${id}`, token);

export const createProduct = (token: string, body: Omit<AdminProduct, 'id'>) =>
  adminRequest<AdminProduct>('/admin/products', token, json('POST', body));

export const updateProduct = (token: string, id: number, body: Partial<Omit<AdminProduct, 'id'>>) =>
  adminRequest<AdminProduct>(`/admin/products/${id}`, token, json('PATCH', body));

export const deleteProduct = (token: string, id: number) =>
  adminRequest<null>(`/admin/products/${id}`, token, json('DELETE'));

export const setTranslation = (token: string, id: number, locale: Locale, body: Omit<AdminTranslation, 'locale'>) =>
  adminRequest<AdminTranslation>(`/admin/products/${id}/translations/${locale}`, token, json('PUT', body));

// --- variants and prices ---

type VariantBody = Omit<AdminVariant, 'id' | 'product_id' | 'prices'>;

export const createVariant = (token: string, productId: number, body: VariantBody) =>
  adminRequest<AdminVariant>(`/admin/products/${productId}/variants`, token, json('POST', body));

export const updateVariant = (token: string, id: number, body: Partial<VariantBody>) =>
  adminRequest<AdminVariant>(`/admin/variants/${id}`, token, json('PATCH', body));

export const deleteVariant = (token: string, id: number) =>
  adminRequest<null>(`/admin/variants/${id}`, token, json('DELETE'));

export const setPrice = (token: string, variantId: number, body: Partial<Omit<AdminPrice, 'variant_id'>> & { price: string }) =>
  adminRequest<AdminPrice>(`/admin/variants/${variantId}/price`, token, json('PUT', body));

// --- gemstones ---

export const listGemstones = (token: string) =>
  adminRequest<Gemstone[]>('/admin/gemstones', token);

export const addGemstone = (token: string, productId: number, body: Partial<Omit<ProductGemstoneLink, 'id' | 'product_id'>> & { gemstone_id: number }) =>
  adminRequest<ProductGemstoneLink>(`/admin/products/${productId}/gemstones`, token, json('POST', body));

export const removeGemstone = (token: string, productId: number, linkId: number) =>
  adminRequest<null>(`/admin/products/${productId}/gemstones/${linkId}`, token, json('DELETE'));

// --- images ---

export function uploadImage(token: string, productId: number, file: File, altText?: string, isPrimary = false) {
  const form = new FormData();
  form.append('file', file);
  if (altText) form.append('alt_text', altText);
  form.append('is_primary', String(isPrimary));
  return adminRequest<AdminImage>(`/admin/products/${productId}/images`, token, { method: 'POST', body: form });
}

export const updateImage = (token: string, id: number, body: Partial<Pick<AdminImage, 'is_primary' | 'sort_order' | 'alt_text'>>) =>
  adminRequest<AdminImage>(`/admin/images/${id}`, token, json('PATCH', body));

export const deleteImage = (token: string, id: number) =>
  adminRequest<null>(`/admin/images/${id}`, token, json('DELETE'));

// --- exchange rates (Admin only) ---

export const getMarketRates = (token: string) =>
  adminRequest<MarketRate[]>('/admin/exchange-rates/market', token);

export const setRate = (token: string, currency: string, body: Pick<ExchangeRate, 'rate_to_uah' | 'source'>) =>
  adminRequest<ExchangeRate>(`/admin/exchange-rates/${currency}`, token, json('PUT', body));
