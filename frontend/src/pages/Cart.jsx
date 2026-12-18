import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Trash2,
  Minus,
  Plus,
  ShoppingBag,
  ArrowRight,
  Truck,
  ShieldCheck,
} from 'lucide-react';
import { useCart } from '../context/CartContext';
import ConfirmDialog from '../components/ConfirmDialog';
import '../styles/Cart.css';

const FALLBACK_IMAGE = 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=300&q=80';

export default function Cart() {
  const { cartItems, cartTotal, updateQuantity, removeFromCart, clearCart, loading } = useCart();
  const [confirmClear, setConfirmClear] = useState(false);

  if (loading) {
    return (
      <div className="loading-screen">
        <div className="spinner" />
        <p>Loading your cart...</p>
      </div>
    );
  }

  if (cartItems.length === 0) {
    return (
      <div className="empty-state">
        <div className="empty-state-box">
          <ShoppingBag size={32} />
        </div>
        <h2>Your cart is empty</h2>
        <p>Looks like you haven't added any items to your shopping cart yet.</p>
        <Link to="/products" className="btn btn-primary btn-md">
          Start Shopping <ArrowRight size={17} />
        </Link>
      </div>
    );
  }

  const tax = cartTotal * 0.08;
  const freeShippingThreshold = 100;
  const shipping = cartTotal >= freeShippingThreshold ? 0 : 9.99;
  const total = cartTotal + tax + shipping;
  const remainingForFree = Math.max(0, freeShippingThreshold - cartTotal);
  const progressPct = Math.min(100, (cartTotal / freeShippingThreshold) * 100);

  return (
    <div className="cart-page container">
      <div className="cart-header">
        <div>
          <h1>Shopping Cart</h1>
          <p>{cartItems.length} product{cartItems.length === 1 ? '' : 's'} in your bag</p>
        </div>
        <button type="button" className="btn btn-ghost btn-sm" onClick={() => setConfirmClear(true)}>
          <Trash2 size={15} /> Clear Cart
        </button>
      </div>

      {/* Free Shipping Progress */}
      <div className="shipping-progress-card">
        <div className="shipping-progress-text">
          <Truck size={17} />
          {remainingForFree === 0 ? (
            <span>You unlocked <strong>FREE Express Shipping!</strong></span>
          ) : (
            <span>Add <strong>${remainingForFree.toFixed(2)}</strong> more to unlock Free Shipping ($100+)</span>
          )}
        </div>
        <div className="shipping-bar-track">
          <div className="shipping-bar-fill" style={{ width: `${progressPct}%` }} />
        </div>
      </div>

      <div className="cart-layout">
        <div className="cart-items-list">
          {cartItems.map((item) => {
            const unitPrice = item.product.discountPrice ?? item.product.price;
            const lineTotal = Number(unitPrice) * item.quantity;
            return (
              <div key={item.id} className="cart-item-card">
                <Link to={`/products/${item.product.id}`} className="cart-item-img">
                  <img
                    src={item.product.imageUrl || FALLBACK_IMAGE}
                    alt={item.product.name}
                    onError={(e) => { e.currentTarget.src = FALLBACK_IMAGE; }}
                  />
                </Link>

                <div className="cart-item-info">
                  <span className="cart-item-brand">{item.product.brand || 'ShopSphere'}</span>
                  <Link to={`/products/${item.product.id}`} className="cart-item-title">
                    {item.product.name}
                  </Link>
                  <div className="cart-item-unit">
                    <span className="unit-current">${Number(unitPrice).toFixed(2)}</span>
                    {item.product.discountPrice && item.product.discountPrice < item.product.price && (
                      <span className="unit-original">${Number(item.product.price).toFixed(2)}</span>
                    )}
                  </div>
                </div>

                <div className="cart-item-controls">
                  <div className="cart-qty">
                    <button
                      type="button"
                      onClick={() => updateQuantity(item.product.id, item.quantity - 1)}
                      aria-label="Decrease quantity"
                    >
                      <Minus size={15} />
                    </button>
                    <span>{item.quantity}</span>
                    <button
                      type="button"
                      onClick={() => updateQuantity(item.product.id, item.quantity + 1)}
                      disabled={item.quantity >= item.product.stockQuantity}
                      aria-label="Increase quantity"
                    >
                      <Plus size={15} />
                    </button>
                  </div>

                  <span className="cart-line-total">${lineTotal.toFixed(2)}</span>

                  <button
                    type="button"
                    className="cart-remove-btn"
                    onClick={() => removeFromCart(item.product.id)}
                    aria-label={`Remove ${item.product.name}`}
                    title="Remove item"
                  >
                    <Trash2 size={17} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        <aside className="cart-summary-card">
          <h2>Order Summary</h2>

          <div className="summary-rows">
            <div className="summary-row">
              <span>Subtotal</span>
              <span>${cartTotal.toFixed(2)}</span>
            </div>
            <div className="summary-row">
              <span>Estimated Tax (8%)</span>
              <span>${tax.toFixed(2)}</span>
            </div>
            <div className="summary-row">
              <span>Shipping</span>
              <span className={shipping === 0 ? 'summary-free' : ''}>
                {shipping === 0 ? 'FREE' : `$${shipping.toFixed(2)}`}
              </span>
            </div>
          </div>

          <div className="summary-total-row">
            <span>Order Total</span>
            <span>${total.toFixed(2)}</span>
          </div>

          <Link to="/checkout" className="btn btn-primary btn-lg cart-checkout-btn">
            Proceed to Checkout <ArrowRight size={17} />
          </Link>

          <Link to="/products" className="btn btn-secondary btn-md cart-continue-btn">
            Continue Shopping
          </Link>

          <p className="summary-security-note">
            <ShieldCheck size={15} /> Protected by ShopSphere secure checkout
          </p>
        </aside>
      </div>

      <ConfirmDialog
        open={confirmClear}
        title="Clear Shopping Cart?"
        message="This will remove all items currently in your cart. This action cannot be undone."
        confirmText="Clear Cart"
        onConfirm={async () => {
          await clearCart();
          setConfirmClear(false);
        }}
        onCancel={() => setConfirmClear(false)}
      />
    </div>
  );
}
