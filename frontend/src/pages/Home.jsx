import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Truck,
  ShieldCheck,
  RefreshCw,
  Headphones,
  Sparkles,
  Tag,
  Zap,
} from 'lucide-react';
import ProductCard from '../components/ProductCard';
import CategoryCard from '../components/CategoryCard';
import { SkeletonProductGrid, SkeletonCategoryGrid } from '../components/SkeletonCard';
import { productAPI, categoryAPI } from '../services/api';
import '../styles/Home.css';

const HERO_IMAGE = 'https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?w=1100&q=80';

export default function Home() {
  const [featured, setFeatured] = useState([]);
  const [newArrivals, setNewArrivals] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchHomeData = async () => {
      setLoading(true);
      setError('');
      try {
        const [featRes, catRes, newestRes] = await Promise.all([
          productAPI.getFeatured(),
          categoryAPI.getAll(),
          productAPI.getAll(0, 4, 'createdAt', 'desc'),
        ]);
        setFeatured(featRes.data || []);
        setCategories(catRes.data || []);
        setNewArrivals(newestRes.data?.content || []);
      } catch {
        setError('Unable to load store catalog right now. Please try refreshing.');
      } finally {
        setLoading(false);
      }
    };
    fetchHomeData();
  }, []);

  return (
    <div className="home-page">
      {/* Hero Banner */}
      <section className="hero-section">
        <div className="container hero-grid">
          <div className="hero-copy">
            <span className="hero-eyebrow">
              <Sparkles size={14} /> Curated Marketplace Collection
            </span>
            <h1>Discover Products That Match Your Lifestyle</h1>
            <p className="hero-subtitle">
              Explore quality products, exclusive deals and a better shopping experience across electronics, fashion, and home essentials.
            </p>
            <div className="hero-actions">
              <Link to="/products" className="btn btn-primary btn-lg">
                Shop Now <ArrowRight size={18} />
              </Link>
              <a href="#categories" className="btn btn-outline-light btn-lg">
                Explore Collections
              </a>
            </div>
            <div className="hero-metrics">
              <div className="hero-metric">
                <strong>Fast Delivery</strong>
                <span>Free over $100</span>
              </div>
              <div className="hero-metric-divider" />
              <div className="hero-metric">
                <strong>Verified Quality</strong>
                <span>Top-rated brands</span>
              </div>
              <div className="hero-metric-divider" />
              <div className="hero-metric">
                <strong>Secure Checkout</strong>
                <span>JWT protected</span>
              </div>
            </div>
          </div>

          <div className="hero-media">
            <div className="hero-image-frame">
              <img
                src={HERO_IMAGE}
                alt="Curated lifestyle and shopping essentials"
              />
              <div className="hero-floating-card">
                <div className="floating-icon">
                  <Tag size={18} />
                </div>
                <div>
                  <strong>Seasonal Offers Live</strong>
                  <span>Save up to 25% on featured picks</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Value Props Strip */}
      <section className="trust-strip">
        <div className="container trust-grid">
          <div className="trust-item">
            <span className="trust-icon"><Truck size={20} /></span>
            <div>
              <h3>Free Shipping</h3>
              <p>On orders above $100</p>
            </div>
          </div>
          <div className="trust-item">
            <span className="trust-icon"><ShieldCheck size={20} /></span>
            <div>
              <h3>Secure Payment</h3>
              <p>Protected checkout flow</p>
            </div>
          </div>
          <div className="trust-item">
            <span className="trust-icon"><RefreshCw size={20} /></span>
            <div>
              <h3>Easy Returns</h3>
              <p>30-day return window</p>
            </div>
          </div>
          <div className="trust-item">
            <span className="trust-icon"><Headphones size={20} /></span>
            <div>
              <h3>24/7 Support</h3>
              <p>Dedicated customer care</p>
            </div>
          </div>
        </div>
      </section>

      {error && (
        <div className="container" style={{ marginTop: '24px' }}>
          <div className="alert-banner alert-error">{error}</div>
        </div>
      )}

      {/* Shop by Category */}
      <section id="categories" className="home-section container">
        <div className="section-header">
          <div>
            <h2>Shop by Category</h2>
            <p className="section-subtitle">Browse handpicked departments tailored for everyday needs.</p>
          </div>
          <Link to="/products" className="view-all-link">
            All Categories <ArrowRight size={16} />
          </Link>
        </div>

        {loading ? (
          <SkeletonCategoryGrid count={4} />
        ) : categories.length === 0 ? (
          <p className="section-empty-note">No categories available yet.</p>
        ) : (
          <div className="categories-grid">
            {categories.map((cat) => (
              <CategoryCard key={cat.id} category={cat} />
            ))}
          </div>
        )}
      </section>

      {/* Trending Products (Featured) */}
      <section className="home-section container">
        <div className="section-header">
          <div>
            <h2>Trending Products</h2>
            <p className="section-subtitle">Popular, top-rated picks loved by shoppers right now.</p>
          </div>
          <Link to="/products?sort=rating-desc" className="view-all-link">
            View All <ArrowRight size={16} />
          </Link>
        </div>

        {loading ? (
          <SkeletonProductGrid count={4} />
        ) : featured.length === 0 ? (
          <p className="section-empty-note">No trending products found.</p>
        ) : (
          <div className="products-grid">
            {featured.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>

      {/* Special Offers */}
      <section className="home-section container">
        <div className="offers-grid">
          <div className="offer-banner offer-banner-navy">
            <div className="offer-content">
              <span className="offer-pill"><Zap size={13} /> Limited Time Deal</span>
              <h3>Upgrade Your Tech Setup</h3>
              <p>Discover markdowns on flagship smartphones, pro audio, and workstation gear.</p>
              <Link to="/products?sort=price-asc" className="btn btn-primary btn-sm">
                Shop Tech Deals <ArrowRight size={15} />
              </Link>
            </div>
            <img
              src="https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&q=80"
              alt="Headphones deal"
              className="offer-img"
              loading="lazy"
            />
          </div>

          <div className="offer-banner offer-banner-light">
            <div className="offer-content">
              <span className="offer-pill offer-pill-green"><Tag size={13} /> Best Value</span>
              <h3>Curated Home &amp; Lifestyle</h3>
              <p>Free shipping automatically applies when your cart subtotal reaches $100 or more.</p>
              <Link to="/products" className="btn btn-secondary btn-sm">
                Explore Store <ArrowRight size={15} />
              </Link>
            </div>
            <img
              src="https://images.unsplash.com/photo-1592078615290-033ee584e267?w=500&q=80"
              alt="Home furniture"
              className="offer-img"
              loading="lazy"
            />
          </div>
        </div>
      </section>

      {/* New Arrivals */}
      <section className="home-section container">
        <div className="section-header">
          <div>
            <h2>New Arrivals</h2>
            <p className="section-subtitle">Freshly added products across our marketplace.</p>
          </div>
          <Link to="/products?sort=createdAt-desc" className="view-all-link">
            See Latest <ArrowRight size={16} />
          </Link>
        </div>

        {loading ? (
          <SkeletonProductGrid count={4} />
        ) : newArrivals.length === 0 ? (
          <p className="section-empty-note">No new arrivals available right now.</p>
        ) : (
          <div className="products-grid">
            {newArrivals.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
