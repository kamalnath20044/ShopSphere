import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Banknote, CreditCard, Zap, Lock, ArrowLeft, Info } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { orderAPI } from '../services/api';
import toast from 'react-hot-toast';
import '../styles/Checkout.css';

const PAYMENT_METHODS = [
  { id: 'COD', label: 'Cash on Delivery', desc: 'Pay when your order arrives', icon: Banknote },
  { id: 'CREDIT_CARD', label: 'Credit / Debit Card', desc: 'Recorded as card payment preference', icon: CreditCard },
  { id: 'STRIPE', label: 'Stripe Checkout', desc: 'Simulated gateway selection (demo mode)', icon: Zap },
];

export default function Checkout() {
  const { cartItems, cartTotal, fetchCart, loading: cartLoading } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);

  const [form, setForm] = useState({
    shippingName: user?.fullName || '',
    shippingAddress: '',
    shippingCity: '',
    shippingState: '',
    shippingZipCode: '',
    shippingPhone: '',
    notes: '',
    paymentMethod: 'COD',
  });

  useEffect(() => {
    if (!cartLoading && cartItems.length === 0) {
      navigate('/cart');
    }
  }, [cartLoading, cartItems.length, navigate]);

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const tax = cartTotal * 0.08;
  const shipping = cartTotal >= 100 ? 0 : 9.99;
  const total = cartTotal + tax + shipping;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await orderAPI.placeOrder(form);
      await fetchCart();
      toast.success('Order placed successfully!');
      navigate('/orders');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to place order');
    } finally {
      setSubmitting(false);
    }
  };

  if (cartLoading || cartItems.length === 0) {
    return (
      <div className="loading-screen">
        <div className="spinner" />
      </div>
    );
  }

  return (
    <div className="checkout-page container">
      <Link to="/cart" className="checkout-back-link">
        <ArrowLeft size={16} /> Back to Cart
      </Link>

      <div className="checkout-head">
        <h1>Secure Checkout</h1>
        <p>Complete your shipping and payment details to confirm your order.</p>
      </div>

      <div className="checkout-layout">
        <form className="checkout-form-card" onSubmit={handleSubmit}>
          <section className="checkout-section">
            <h2>1. Shipping Information</h2>
            <div className="checkout-row-2">
              <div className="field-group">
                <label htmlFor="shippingName">Full Name</label>
                <input
                  id="shippingName"
                  name="shippingName"
                  value={form.shippingName}
                  onChange={handleChange}
                  placeholder="John Doe"
                  required
                />
              </div>
              <div className="field-group">
                <label htmlFor="shippingPhone">Phone Number</label>
                <input
                  id="shippingPhone"
                  name="shippingPhone"
                  value={form.shippingPhone}
                  onChange={handleChange}
                  placeholder="+1 555 010 9999"
                  required
                />
              </div>
            </div>

            <div className="field-group">
              <label htmlFor="shippingAddress">Street Address</label>
              <input
                id="shippingAddress"
                name="shippingAddress"
                value={form.shippingAddress}
                onChange={handleChange}
                placeholder="123 Market Street, Apt 4B"
                required
              />
            </div>

            <div className="checkout-row-3">
              <div className="field-group">
                <label htmlFor="shippingCity">City</label>
                <input
                  id="shippingCity"
                  name="shippingCity"
                  value={form.shippingCity}
                  onChange={handleChange}
                  placeholder="San Francisco"
                  required
                />
              </div>
              <div className="field-group">
                <label htmlFor="shippingState">State</label>
                <input
                  id="shippingState"
                  name="shippingState"
                  value={form.shippingState}
                  onChange={handleChange}
                  placeholder="CA"
                  required
                />
              </div>
              <div className="field-group">
                <label htmlFor="shippingZipCode">ZIP / Postal Code</label>
                <input
                  id="shippingZipCode"
                  name="shippingZipCode"
                  value={form.shippingZipCode}
                  onChange={handleChange}
                  placeholder="94105"
                  required
                />
              </div>
            </div>

            <div className="field-group">
              <label htmlFor="notes">Delivery Notes (Optional)</label>
              <textarea
                id="notes"
                name="notes"
                rows="3"
                value={form.notes}
                onChange={handleChange}
                placeholder="Leave package at front desk..."
              />
            </div>
          </section>

          <section className="checkout-section">
            <h2>2. Payment Method</h2>
            <div className="payment-grid">
              {PAYMENT_METHODS.map(({ id, label, desc, icon: Icon }) => (
                <label
                  key={id}
                  className={`payment-card ${form.paymentMethod === id ? 'selected' : ''}`}
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    value={id}
                    checked={form.paymentMethod === id}
                    onChange={handleChange}
                  />
                  <span className="payment-icon"><Icon size={18} /></span>
                  <div>
                    <strong>{label}</strong>
                    <span>{desc}</span>
                  </div>
                </label>
              ))}
            </div>

            {form.paymentMethod !== 'COD' && (
              <div className="alert-banner alert-info" style={{ marginTop: '14px' }}>
                <Info size={18} style={{ flexShrink: 0, marginTop: '2px' }} />
                <span>
                  Note: The backend records your chosen payment method on the order in <code>PENDING</code> status. No real card charge is processed in this environment.
                </span>
              </div>
            )}
          </section>

          <button type="submit" className="btn btn-primary btn-lg checkout-submit-btn" disabled={submitting}>
            <Lock size={17} />
            {submitting ? 'Placing Order...' : `Place Order — $${total.toFixed(2)}`}
          </button>
        </form>

        <aside className="checkout-summary-card">
          <h2>Order Summary ({cartItems.length})</h2>
          <div className="checkout-items">
            {cartItems.map((item) => {
              const unitPrice = item.product.discountPrice ?? item.product.price;
              return (
                <div key={item.id} className="checkout-item-row">
                  <img src={item.product.imageUrl} alt={item.product.name} />
                  <div className="checkout-item-meta">
                    <p>{item.product.name}</p>
                    <span>Qty: {item.quantity} &times; ${Number(unitPrice).toFixed(2)}</span>
                  </div>
                  <strong>${(Number(unitPrice) * item.quantity).toFixed(2)}</strong>
                </div>
              );
            })}
          </div>

          <div className="checkout-totals">
            <div className="summary-row"><span>Subtotal</span><span>${cartTotal.toFixed(2)}</span></div>
            <div className="summary-row"><span>Tax (8%)</span><span>${tax.toFixed(2)}</span></div>
            <div className="summary-row">
              <span>Shipping</span>
              <span className={shipping === 0 ? 'summary-free' : ''}>
                {shipping === 0 ? 'FREE' : `$${shipping.toFixed(2)}`}
              </span>
            </div>
            <div className="summary-total-row">
              <span>Total</span>
              <span>${total.toFixed(2)}</span>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
