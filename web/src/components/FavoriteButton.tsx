import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/authContext';
import { useFavorites } from '../context/favoritesContext';
import { useLanguage } from '../context/languageContext';

function FavoriteButton({ productId }: { productId: number }) {
  const { user } = useAuth();
  const { isFavorite, toggle } = useFavorites();
  const { t } = useLanguage();
  const navigate = useNavigate();
  const active = isFavorite(productId);

  return (
    <button
      type="button"
      className={`add-to-cart-btn favorite-btn${active ? ' is-active' : ''}`}
      aria-pressed={active}
      aria-label={t(active ? 'favorites.remove' : 'favorites.add')}
      onClick={() => (user ? toggle(productId) : navigate('/login'))}
    >
      <svg width="18" height="18" viewBox="0 0 24 24" fill={active ? 'currentColor' : 'none'}
           stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" aria-hidden="true">
        <path d="M12 21s-7.5-4.6-9.5-9.2C1.2 8.6 3.4 5 7 5c2 0 3.5 1.1 5 3 1.5-1.9 3-3 5-3 3.6 0 5.8 3.6 4.5 6.8C19.5 16.4 12 21 12 21z" />
      </svg>
    </button>
  );
}

export default FavoriteButton;