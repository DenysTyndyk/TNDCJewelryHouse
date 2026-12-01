import { request } from './authApi';
import { toQuery } from './catalogApi';
import type { Locale, ProductListItem } from '../types';

const auth = (token: string) => ({ headers: { Authorization: `Bearer ${token}` } });

export function getFavoriteIds(token: string): Promise<number[]> {
  return request('/favorites/ids', auth(token));
}

export function getFavorites(token: string, locale: Locale): Promise<ProductListItem[]> {
  return request(`/favorites${toQuery({ locale })}`, auth(token));
}

export function addFavorite(productId: number, token: string) {
  return request(`/favorites/${productId}`, { method: 'PUT', ...auth(token) });
}

export function removeFavorite(productId: number, token: string) {
  return request(`/favorites/${productId}`, { method: 'DELETE', ...auth(token) });
}