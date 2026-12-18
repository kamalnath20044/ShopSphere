import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  ShoppingCart,
  Heart,
  Star,
  Truck,
  ShieldCheck,
  RefreshCw,
  Minus,
  Plus,
  ChevronRight,
  CheckCircle2,
  XCircle,
} from 'lucide-react';
import { productAPI, wishlistAPI } from '../services/api';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import ProductCard from '../components/ProductCard';
import toast from 'react-hot-toast';
import '../styles/ProductDetail.css';

const FALLBACK_IMAGE = 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&q=80';

export default function ProductDetail() {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [recommendations, setRecommendations] = useState([]);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [inWishlist, setInWishlist] = useState(false);

  const { addToCart } = useCart();
  const { user } = useAuth();

  useEffect(() => {
    const fetchProduct = async () => {
      setLoading(true);
      setQuantity(1);
      try {
        const [prodRes, recRes] = await Promise.all([
          productAPI.getById(id),
          productAPI.getRecommendations(id),
        ]);
        setProduct(prodRes.data);
        setRecommendations(recRes.data || []);

        if (user) {
          wishlistAPI.isInWishlist(id)
            .then((res) => setInWishlist(Boolean(res.data?.inWishlist)))
            .catch(() => {});
        }
      } catch {
        setProduct(null);
        toast.error('Product not found');
      } finally {
        setLoading(false);
      }
    };
    fetchProduct();
    window.scrollTo(0, 0);
  }, [id, user]);

  if (loading) {
    return (
      <div className="container detail-skeleton-wrap">
        <div className="detail-skeleton-grid">
          <div className="skeleton" style={{ height: '440px', borderRadius: '14px' }} />
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div className="skeleton" style={{ height: '20px', width: '30%' }} />
            <div className="skeleton" style={{ height: '36px', width: '85%' }} />
            <div className="skeleton" style={{ height: '28px', width: '40%' }} />
            <div className="skeleton" style={{ height: '100px', width: '100%' }} />
            <div className="skeleton" style={{ height: '48px', width: '70%' }} />
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="empty-state">
        <h2>Product Not Found</h2>
        <p>This product may have been removed or is no longer available.</p>
        <Link to="/products" className="btn btn-primary btn-md">Browse All Products</Link>
      </div>
    );
  }

  const currentPrice = product.discountPrice ?? product.price;
  const hasDiscount = Boolean(product.discountPrice && product.discountPrice < product.price);
  const discountPercent = hasDiscount
    ? Math.round((1 - product.discountPrice / product.price) * 100)
    : 0;
  const savings = hasDiscount ? Number(product.price) - Number(product.discountPrice) : 0;

  const handleToggleWishlist = async () => {
    if (!user) {
      toast.error('Please sign in to save items to your wishlist');
      return;
    }
    try {
      if (inWishlist) {
        await wishlistAPI.removeFromWishlist(product.id);
        setInWishlist(false);
        toast.success('Removed from wishlist');
      } else {
        await wishlistAPI.addToWishlist(product.id);
        setInWishlist(true);
        toast.success('Added to wishlist!');
      }
    } catch {
      toast.error('Failed to update wishlist');
    }
  };

  return (
    <div className="product-detail-page container">
      {/* Breadcrumb */}
      <nav className="breadcrumb" aria-label="Breadcrumb">
        <Link to="/">Home</Link>
        <ChevronRight size={14} />
        <Link to="/products">Shop</Link>
        {product.categoryName && (
          <>
            <ChevronRight size={14} />
            <Link to={`/products?category=${product.categoryId}`}>{product.categoryName}</Link>
          </>
        )}
        <ChevronRight size={14} />
        <span className="breadcrumb-current">{product.name}</span>
      </nav>

      {/* Main Product Showcase */}
      <div className="detail-grid">
        <div className="detail-gallery">
          <div className="detail-image-box">
            <img
              src={product.imageUrl || FALLBACK_IMAGE}
              alt={product.name}
              onError={(e) => { e.currentTarget.src = FALLBACK_IMAGE; }}
            />
            {hasDiscount && (
              <span className="detail-discount-pill">-{discountPercent}% OFF</span>
            )}
          </div>
        </div>

        <div className="detail-summary">
          <div className="detail-top-meta">
            <span className="detail-brand-tag">{product.brand || 'ShopSphere'}</span>
            {product.categoryName && (
              <span className="detail-cat-tag">{product.categoryName}</span>
            )}
          </div>

          <h1 className="detail-title">{product.name}</h1>

          <div className="detail-rating-row">
            <div className="detail-stars">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star
                  key={i}
                  size={16}
                  fill={i < Math.round(product.rating || 0) ? '#F59E0B' : 'none'}
                  color={i < Math.round(product.rating || 0) ? '#F59E0B' : '#CBD5E1'}
                />
              ))}
            </div>
            <span className="detail-rating-score">{Number(product.rating || 0).toFixed(1)}</span>
            <span className="detail-review-count">({(product.reviewCount || 0).toLocaleString()} reviews)</span>
          </div>

          <div className="detail-pricing-card">
            <div className="detail-price-line">
              <span className="detail-price-current">${Number(currentPrice).toFixed(2)}</span>
              {hasDiscount && (
                <span className="detail-price-original">${Number(product.price).toFixed(2)}</span>
              )}
              {hasDiscount && (
                <span className="detail-save-badge">Save ${savings.toFixed(2)}</span>
              )}
            </div>

            <div className="detail-availability">
              {product.stockQuantity > 0 ? (
                <span className="stock-badge in-stock">
                  <CheckCircle2 size={15} /> In Stock ({product.stockQuantity} units available)
                </span>
              ) : (
                <span className="stock-badge out-stock">
                  <XCircle size={15} /> Currently Out of Stock
                </span>
              )}
            </div>
          </div>

          <p className="detail-description">
            {product.description || 'High-quality product curated by ShopSphere.'}
          </p>

          {/* Actions */}
          <div className="detail-actions-row">
            {product.stockQuantity > 0 && (
              <div className="qty-stepper" aria-label="Quantity selector">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  disabled={quantity <= 1}
                  aria-label="Decrease quantity"
                >
                  <Minus size={16} />
                </button>
                <span>{quantity}</span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(product.stockQuantity, q + 1))}
                  disabled={quantity >= product.stockQuantity}
                  aria-label="Increase quantity"
                >
                  <Plus size={16} />
                </button>
              </div>
            )}

            <button
              type="button"
              className="btn btn-primary btn-lg detail-cart-btn"
              disabled={product.stockQuantity === 0}
              onClick={() => {
                if (!user) {
                  toast.error('Please sign in to add items to your cart');
                  return;
                }
                addToCart(product.id, quantity);
              }}
            >
              <ShoppingCart size={18} />
              {product.stockQuantity === 0 ? 'Out of Stock' : 'Add to Cart'}
            </button>

            <button
              type="button"
              className={`detail-wish-btn ${inWishlist ? 'active' : ''}`}
              onClick={handleToggleWishlist}
              aria-label={inWishlist ? 'Remove from wishlist' : 'Add to wishlist'}
              title={inWishlist ? 'Saved in wishlist' : 'Add to wishlist'}
            >
              <Heart size={20} fill={inWishlist ? 'currentColor' : 'none'} />
            </button>
          </div>

          {/* Perks */}
          <div className="detail-perks">
            <div className="perk-item">
              <Truck size={18} />
              <div>
                <strong>Free Shipping</strong>
                <span>On orders above $100</span>
              </div>
            </div>
            <div className="perk-item">
              <RefreshCw size={18} />
              <div>
                <strong>30-Day Returns</strong>
                <span>Simple return policy</span>
              </div>
            </div>
            <div className="perk-item">
              <ShieldCheck size={18} />
              <div>
                <strong>1-Year Warranty</strong>
                <span>Genuine product guarantee</span>
              </div>
            </div>
          </div>

          {/* Product Specifications */}
          <div className="detail-specs">
            <h3>Product Specifications</h3>
            <div className="specs-table">
              <div className="spec-row">
                <span className="spec-key">Brand</span>
                <span className="spec-val">{product.brand || 'ShopSphere'}</span>
              </div>
              <div className="spec-row">
                <span className="spec-key">Category</span>
                <span className="spec-val">{product.categoryName || 'General'}</span>
              </div>
              <div className="spec-row">
                <span className="spec-key">Product ID</span>
                <span className="spec-val">SKU-{String(product.id).padStart(4, '0')}</span>
              </div>
              <div className="spec-row">
                <span className="spec-key">Availability</span>
                <span className="spec-val">
                  {product.stockQuantity > 0 ? `${product.stockQuantity} in stock` : 'Out of stock'}
                </span>
              </div>
              <div className="spec-row">
                <span className="spec-key">Customer Rating</span>
                <span className="spec-val">{Number(product.rating || 0).toFixed(1)} / 5.0</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Recommendations */}
      {recommendations.length > 0 && (
        <section className="recommendations-section">
          <div className="section-header">
            <div>
              <h2>You May Also Like</h2>
              <p className="section-subtitle">Similar items from {product.categoryName || 'our catalog'}</p>
            </div>
          </div>
          <div className="recommendations-grid">
            {recommendations.map((rec) => (
              <ProductCard key={rec.id} product={rec} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
