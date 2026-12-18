import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ShoppingCart, Heart, Star, Check } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { wishlistAPI } from '../services/api';
import toast from 'react-hot-toast';
import '../styles/ProductCard.css';

const FALLBACK_IMAGE = 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500&q=80';

export default function ProductCard({ product }) {
  const { addToCart } = useCart();
  const { user } = useAuth();
  const [wishlisted, setWishlisted] = useState(false);
  const [adding, setAdding] = useState(false);

  const currentPrice = product.discountPrice ?? product.price;
  const hasDiscount = Boolean(product.discountPrice && product.discountPrice < product.price);
  const discountPercent = hasDiscount
    ? Math.round((1 - product.discountPrice / product.price) * 100)
    : 0;
  const outOfStock = product.stockQuantity === 0;

  const handleAddToCart = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!user) {
      toast.error('Please sign in to add items to your cart');
      return;
    }
    if (outOfStock || adding) return;
    setAdding(true);
    try {
      await addToCart(product.id, 1);
    } finally {
      setTimeout(() => setAdding(false), 350);
    }
  };

  const handleWishlist = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!user) {
      toast.error('Please sign in to save items to your wishlist');
      return;
    }
    try {
      if (wishlisted) {
        await wishlistAPI.removeFromWishlist(product.id);
        setWishlisted(false);
        toast.success('Removed from wishlist');
      } else {
        await wishlistAPI.addToWishlist(product.id);
        setWishlisted(true);
        toast.success('Added to wishlist!');
      }
    } catch {
      toast.error('Could not update wishlist');
    }
  };

  return (
    <article className="product-card">
      <Link to={`/products/${product.id}`} className="product-card-link">
        <div className="product-card-media">
          <img
            src={product.imageUrl || FALLBACK_IMAGE}
            alt={product.name}
            loading="lazy"
            onError={(e) => { e.currentTarget.src = FALLBACK_IMAGE; }}
          />
          {hasDiscount && (
            <span className="product-discount-badge">-{discountPercent}% OFF</span>
          )}
          <button
            type="button"
            className={`product-wishlist-btn ${wishlisted ? 'active' : ''}`}
            onClick={handleWishlist}
            aria-label={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
            title={wishlisted ? 'Remove from wishlist' : 'Save to wishlist'}
          >
            <Heart size={17} fill={wishlisted ? 'currentColor' : 'none'} />
          </button>
          {outOfStock && <span className="product-oos-overlay">Out of Stock</span>}
        </div>

        <div className="product-card-body">
          <div className="product-card-meta">
            <span className="product-brand">{product.brand || product.categoryName || 'ShopSphere'}</span>
            {product.rating > 0 && (
              <span className="product-rating">
                <Star size={13} fill="#F59E0B" color="#F59E0B" />
                <span>{Number(product.rating).toFixed(1)}</span>
                {product.reviewCount > 0 && (
                  <span className="product-reviews">({product.reviewCount.toLocaleString()})</span>
                )}
              </span>
            )}
          </div>

          <h3 className="product-title">{product.name}</h3>

          <div className="product-price-row">
            <div className="product-prices">
              <span className="product-price-current">${Number(currentPrice || 0).toFixed(2)}</span>
              {hasDiscount && (
                <span className="product-price-original">${Number(product.price).toFixed(2)}</span>
              )}
            </div>
            {hasDiscount && (
              <span className="product-save-tag">
                Save ${(Number(product.price) - Number(currentPrice)).toFixed(0)}
              </span>
            )}
          </div>

          {product.stockQuantity > 0 && product.stockQuantity <= 5 && (
            <p className="product-low-stock">Only {product.stockQuantity} left in stock</p>
          )}
        </div>
      </Link>

      <div className="product-card-footer">
        <button
          type="button"
          className={`product-add-btn ${adding ? 'added' : ''}`}
          onClick={handleAddToCart}
          disabled={outOfStock}
        >
          {outOfStock ? (
            'Out of Stock'
          ) : adding ? (
            <>
              <Check size={16} /> Added
            </>
          ) : (
            <>
              <ShoppingCart size={16} /> Add to Cart
            </>
          )}
        </button>
      </div>
    </article>
  );
}
