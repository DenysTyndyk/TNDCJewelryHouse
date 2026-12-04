import { request } from './authApi';
import { ownerRequest } from './cartApi';
import { toQuery } from './catalogApi';
import { TRACKING_HEADER } from './telemetryApi';
import type { ProductFilters, SavedSearch, SearchMode, SearchResponse } from '../types';

const auth = (token: string) => ({ headers: { Authorization: `Bearer ${token}` } });

export type SearchParams = Omit<ProductFilters, 'sort' | 'cursor'> & {
  q: string;
  mode?: SearchMode;
  offset?: number;
};

export function searchProducts(params: SearchParams, accessToken: string | null, consented: boolean): Promise<SearchResponse> {
  return ownerRequest(
    `/search${toQuery(params)}`,
    accessToken,
    consented ? { headers: { [TRACKING_HEADER]: 'granted' } } : {},
  );
}

export function getRecentSearches(accessToken: string | null, consented: boolean): Promise<string[]> {
  return ownerRequest('/search/recent', accessToken, consented ? { headers: { [TRACKING_HEADER]: 'granted' } } : {});
}

export function forgetRecentSearch(q: string, accessToken: string | null) {
  return ownerRequest(`/search/recent${toQuery({ q })}`, accessToken, { method: 'DELETE' });
}

export function getSavedSearches(token: string): Promise<SavedSearch[]> {
  return request('/search/saved', auth(token));
}

export function saveSearch(q: string, token: string): Promise<SavedSearch> {
  return request('/search/saved', { method: 'POST', body: JSON.stringify({ q }), ...auth(token) });
}

export function deleteSavedSearch(id: number, token: string) {
  return request(`/search/saved/${id}`, { method: 'DELETE', ...auth(token) });
}
