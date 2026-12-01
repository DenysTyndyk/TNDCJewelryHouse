import { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import ItemCard from '../components/ItemCard/ItemCard';
import { getFavorites } from '../api/favoritesApi';
import { toItem } from '../api/catalogApi';
import { useAuth } from '../context/authContext';
import { useFavorites } from '../context/favoritesContext';
import { useLanguage } from '../context/languageContext';
import type { Item } from '../types';

function Favorites() {
  const { user, accessToken, loading } = useAuth();
  const { isFavorite } = useFavorites();
  const { language, t } = useLanguage();
  const [items, setItems] = useState<Item[] | null>(null);

  useEffect(() => {
    if (!accessToken) return;
    let active = true;
    getFavorites(accessToken, language)
      .then((list) => { if (active) setItems(list.map(toItem)); })
      .catch(() => { if (active) setItems([]); });
    return () => { active = false; };
  }, [accessToken, language]);

  if (!loading && !user) return <Navigate to="/login" replace />;

  const visible = (items ?? []).filter((item) => isFavorite(item.id));

  return (
    <main className="section">
      <div className="container">
        <h1>{t('favorites.title')}</h1>
        {items !== null && visible.length === 0 && <p>{t('favorites.empty')}</p>}
        <div className="product-grid">
          {visible.map((item) => <ItemCard key={item.id} item={item} />)}
        </div>
      </div>
    </main>
  );
}

export default Favorites;