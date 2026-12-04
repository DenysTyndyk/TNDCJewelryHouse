import React, { createContext, useContext, useEffect, useState } from 'react';
import * as favoritesApi from '../api/favoritesApi';
import { useAuth } from './authContext';

type FavoritesContextValue = {
  count: number;
  isFavorite: (productId: number) => boolean;
  toggle: (productId: number) => Promise<void>;
};

const FavoritesContext = createContext<FavoritesContextValue | undefined>(undefined);

function withId(ids: Set<number>, id: number, on: boolean) {
  const next = new Set(ids);
  if (on) next.add(id); else next.delete(id);
  return next;
}

export const FavoritesProvider = ({ children }: { children: React.ReactNode }) => {
  const { accessToken } = useAuth();
  const [ids, setIds] = useState<Set<number>>(new Set());

  useEffect(() => {
    if (!accessToken) { setIds(new Set()); return; }
    let active = true;
    favoritesApi.getFavoriteIds(accessToken)
      .then((list) => { if (active) setIds(new Set(list)); })
      .catch(() => { /* hearts stay empty; the next token refresh retries */ });
    return () => { active = false; };
  }, [accessToken]);

  async function toggle(productId: number) {
    if (!accessToken) return;
    const wasFavorite = ids.has(productId);
    setIds((prev) => withId(prev, productId, !wasFavorite));
    try {
      if (wasFavorite) await favoritesApi.removeFavorite(productId, accessToken);
      else await favoritesApi.addFavorite(productId, accessToken);
    } catch {
      setIds((prev) => withId(prev, productId, wasFavorite));
    }
  }

  return (
    <FavoritesContext.Provider value={{ count: ids.size, isFavorite: (id) => ids.has(id), toggle }}>
      {children}
    </FavoritesContext.Provider>
  );
};

export const useFavorites = () => {
  const ctx = useContext(FavoritesContext);
  if (!ctx) throw new Error('useFavorites must be used within FavoritesProvider');
  return ctx;
};