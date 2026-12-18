import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ShoppingBag, Mail, Phone, MapPin, ShieldCheck, X, Globe, Share2, MessageSquare } from 'lucide-react';
import '../styles/Footer.css';

const LEGAL_CONTENT = {
  privacy: {
    title: 'Privacy Policy',
    body: 'ShopSphere respects your privacy. Account credentials are encrypted using BCrypt and authenticated via stateless JWT tokens. Order and shipping details are used strictly to process and track your purchases.',
  },
  terms: {
    title: 'Terms & Conditions',
    body: 'All orders are subject to product availability. Orders over $100 qualify for free shipping; standard shipping is $9.99. Orders in PENDING or CONFIRMED status can be cancelled directly from your My Orders page.',
  },
};

export default function Footer() {
  const [legalModal, setLegalModal] = useState(null);

  return (
    <footer className="footer">
      <div className="container footer-grid">
        <div className="footer-brand">
          <Link to="/" className="footer-logo">
            <span className="footer-logo-mark">
              <ShoppingBag size={18} />
            </span>
            <span>ShopSphere</span>
          </Link>
          <p className="footer-desc">
            A modern full-stack marketplace built for quality products, transparent pricing, and fast, dependable delivery.
          </p>
          <div className="footer-socials">
            <a href="https://github.com/kamalnath20044/ShopSphere" target="_blank" rel="noreferrer" aria-label="GitHub Repository">
              <Globe size={17} />
            </a>
            <a href="https://linkedin.com" target="_blank" rel="noreferrer" aria-label="LinkedIn">
              <Share2 size={17} />
            </a>
            <a href="mailto:support@shopsphere.com" aria-label="Email Support">
              <MessageSquare size={17} />
            </a>
          </div>
        </div>

        <div className="footer-col">
          <h4>Quick Links</h4>
          <Link to="/">Home</Link>
          <Link to="/products">Shop All</Link>
          <Link to="/products?sort=createdAt-desc">New Arrivals</Link>
          <Link to="/cart">Shopping Cart</Link>
          <Link to="/wishlist">Wishlist</Link>
        </div>

        <div className="footer-col">
          <h4>Customer Support</h4>
          <Link to="/orders">Track My Orders</Link>
          <Link to="/profile">My Account</Link>
          <button type="button" className="footer-link-btn" onClick={() => setLegalModal('privacy')}>
            Privacy Policy
          </button>
          <button type="button" className="footer-link-btn" onClick={() => setLegalModal('terms')}>
            Terms &amp; Conditions
          </button>
        </div>

        <div className="footer-col">
          <h4>Contact Us</h4>
          <p className="footer-contact"><Mail size={15} /> support@shopsphere.com</p>
          <p className="footer-contact"><Phone size={15} /> +1 (555) 123-4567</p>
          <p className="footer-contact"><MapPin size={15} /> Mon – Sat, 9:00 AM – 6:00 PM</p>
          <div className="footer-trust-pill">
            <ShieldCheck size={15} /> JWT Secured Checkout
          </div>
        </div>
      </div>

      <div className="footer-bottom">
        <div className="container footer-bottom-inner">
          <p>&copy; {new Date().getFullYear()} ShopSphere. All rights reserved.</p>
          <div className="footer-bottom-links">
            <button type="button" onClick={() => setLegalModal('privacy')}>Privacy</button>
            <button type="button" onClick={() => setLegalModal('terms')}>Terms</button>
          </div>
        </div>
      </div>

      {legalModal && (
        <div className="modal-backdrop" role="dialog" aria-modal="true">
          <div className="modal-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
              <h3 style={{ fontSize: '1.15rem', fontWeight: 700, color: 'var(--navy)' }}>
                {LEGAL_CONTENT[legalModal].title}
              </h3>
              <button
                type="button"
                onClick={() => setLegalModal(null)}
                aria-label="Close"
                style={{ color: 'var(--text-secondary)', padding: '4px' }}
              >
                <X size={18} />
              </button>
            </div>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.94rem', lineHeight: 1.65, marginBottom: '20px' }}>
              {LEGAL_CONTENT[legalModal].body}
            </p>
            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <button type="button" className="btn btn-primary btn-sm" onClick={() => setLegalModal(null)}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </footer>
  );
}
