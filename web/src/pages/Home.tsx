import '../styles/site.css';
import { useState, useEffect } from 'react';
import ItemCard from '../components/ItemCard/ItemCard';
import { listProducts, toItem } from '../api/catalogApi';
import {Link} from 'react-router-dom'
import type { Item } from '../types';
import { useLanguage } from '../context/languageContext';
import { useTracking } from '../context/trackingContext';
import { useAuth } from '../context';
import RecoSection from '../components/RecoSection';
function Home() {
  const { t, language } = useLanguage();
  const { canTrack } = useTracking();
  const { user } = useAuth();
  const [newArrivals, setNewArrivals] = useState<Item[]>([]);
  useEffect(() => {
    let active = true; // ignore a stale response if the language switches mid-request
    listProducts({ sort: 'newest', limit: 3, locale: language })
      .then((page) => active && setNewArrivals(page.items.map(toItem)))
      .catch(() => active && setNewArrivals([]));
    return () => { active = false; };
  }, [language]);
    return (
        <main>
      <section className="hero">
        <div className="hero__media" aria-hidden="true">
          <div className="hero__glow"></div>
        </div>
        <div className="hero__content">
          <p className="hero__brand reveal">TNDC Jewelry House</p>
          <h1 className="hero__title reveal reveal-delay">Quiet luxury, family craft.</h1>
          <p className="hero__text reveal reveal-delay-2">
            {t('home.heroText')}
          </p>
          <div className="btn-group reveal reveal-delay-2">
            <Link className="btn btn--primary" to="/categories">{t('home.exploreCollection')}</Link>
            <Link className="btn btn--ghost" to="#new">{t('home.newArrivals')}</Link>
          </div>
        </div>
      </section>

      <section className="section" id="new">
        <div className="container">
          <p className="section__eyebrow">{t('home.newArrivalsEyebrow')}</p>
          <h2 className="section__title">{t('home.newArrivals')}</h2>
          <p className="section__lead">
            {t('home.newArrivalsLead')}
          </p>
          <hr className="divider" />

          <div className="product-grid">
            {newArrivals.map((item) => (
              <ItemCard key={item.id} item={item} />
            ))}
          </div>
        </div>
      </section>

      <section className="section" style={{ paddingTop: 0 }}>
        <div className="container">
          <p className="section__eyebrow">{t('home.browse')}</p>
          <h2 className="section__title">{t('home.categoriesTitle')}</h2>
          <div className="category-row">
            <Link className="category-tile" to="/categories" state={{ category: 'earrings' }}> <span>{t('categories.filters.Earrings')}</span></Link>
            <Link className="category-tile" to="/categories" state={{ category: 'necklaces' }}> <span>{t('categories.filters.Necklaces')}</span></Link>
            <Link className="category-tile" to="/categories" state={{ category: 'rings' }}> <span>{t('categories.filters.Rings')}</span></Link>
            <Link className="category-tile" to="/categories" state={{ category: 'bracelets' }}> <span>{t('categories.filters.Bracelets')}</span></Link>
          </div>
        </div>
      </section>
      {(user?.show_home_popular ?? true) && <RecoSection title={t('reco.popular')} path="popular" section="home_popular" />}
      {(user?.show_home_for_you ?? true) && <RecoSection title={t('reco.forYou')} path="for-you" section="home_for_you" />}
      {canTrack && (user?.show_home_recent ?? true) && <RecoSection title={t('reco.recent')} path="recently-viewed" section="home_recent" />}
    </main>
    )
}
export default Home;
