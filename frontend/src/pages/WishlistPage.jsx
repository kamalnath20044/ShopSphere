import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Heart, ShoppingCart, Trash2, ArrowRight } from 'lucide-react';
import { wishlistAPI } from '../services/api';
import { useCart } from '../context/CartContext';
import toast from 'react-hot-toast';
import '../styles/Wishlist.css';

const FALLBACK_IMAGE = 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400&q=80';

export default function WishlistPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const { addToCart } = useCart();

  useEffect(() => {
    const fetchWishlist = async () => {
      try {
        const res = await wishlistAPI.getWishlist();
        setItems(res.data || []);
      } catch {
        toast.error('Failed to load wishlist');
      } finally {
        setLoading(false);
      }
    };
    fetchWishlist();
  }, []);

  const handleRemove = async (productId, silent = false) => {
    try {
      await wishlistAPI.removeFromWishlist(productId);
      setItems((prev) => prev.filter((i) => i.product.id !== productId));
      if (!silent) toast.success('Removed from wishlist');
    } catch {
      toast.error('Could not remove item');
    }
  };

  const handleMoveToCart = async (product) => {
    if (product.stockQuantity === 0) {
      toast.error('This product is currently out of stock');
      return;
    }
    await addToCart(product.id, 1);
    await handleRemove(product.id, true);
  };

  if (loading) {
    return (
      <div className="loading-screen">
        <div className="spinner" />
        <p>Loading your saved items...</p>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="empty-state">
        <div className="empty-state-box">
          <Heart size={32} />
        </div>
        <h2>Your wishlist is empty</h2>
        <p>Save your favorite products here to easily track deals and move them to your cart later.</p>
        <Link to="/products" className="btn btn-primary btn-md">
          Explore Products <ArrowRight size={17} />
        </Link>
      </div>
    );
  }

  return (
    <div className="wishlist-page container">
      <div className="wishlist-header">
        <div>
          <h1>My Wishlist</h1>
          <p>{items.length} saved item{items.length === 1 ? '' : 's'}</p>
        </div>
        <Link to="/products" className="btn btn-secondary btn-sm">
          Continue Shopping
        </Link>
      </div>

      <div className="wishlist-grid">
        {items.map((item) => {
          const p = item.product;
          const currentPrice = p.discountPrice ?? p.price;
          const hasDiscount = Boolean(p.discountPrice && p.discountPrice < p.price);

          return (
            <div key={item.id} className="wishlist-card">
              <Link to={`/products/${p.id}`} className="wishlist-media">
                <img
                  src={p.imageUrl || FALLBACK_IMAGE}
                  alt={p.name}
                  onError={(e) => { e.currentTarget.src = FALLBACK_IMAGE; }}
                />
                {hasDiscount && (
                  <span className="wishlist-discount-pill">
                    -{Math.round((1 - p.discountPrice / p.price) * 100)}%
                  </span>
                )}
              </Link>

              <div className="wishlist-body">
                <span className="wishlist-brand">{p.brand || 'ShopSphere'}</span>
                <Link to={`/products/${p.id}`} className="wishlist-title">{p.name}</Link>

                <div className="wishlist-price-row">
                  <span className="wishlist-price">${Number(currentPrice).toFixed(2)}</span>
                  {hasDiscount && (
                    <span className="wishlist-original">${Number(p.price).toFixed(2)}</span>
                  )}
                </div>

                <div className="wishlist-actions">
                  <button
                    type="button"
                    className="btn btn-primary btn-sm wishlist-move-btn"
                    onClick={() => handleMoveToCart(p)}
                    disabled={p.stockQuantity === 0}
                  >
                    <ShoppingCart size={15} />
                    {p.stockQuantity === 0 ? 'Out of Stock' : 'Move to Cart'}
                  </button>
                  <button
                    type="button"
                    className="wishlist-remove-btn"
                    onClick={() => handleRemove(p.id)}
                    aria-label="Remove from wishlist"
                    title="Remove from wishlist"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
