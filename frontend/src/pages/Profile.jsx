import { useState, useEffect, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  User,
  Mail,
  Shield,
  MapPin,
  Package,
  Heart,
  ShoppingCart,
  LogOut,
  LayoutDashboard,
  Info,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { orderAPI, wishlistAPI } from '../services/api';
import ConfirmDialog from '../components/ConfirmDialog';
import '../styles/Profile.css';

export default function Profile() {
  const { user, logout, isAdmin } = useAuth();
  const { cartCount } = useCart();
  const navigate = useNavigate();

  const [orders, setOrders] = useState([]);
  const [wishlistCount, setWishlistCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [confirmLogout, setConfirmLogout] = useState(false);

  useEffect(() => {
    const fetchAccountData = async () => {
      try {
        const [ordersRes, wishRes] = await Promise.all([
          orderAPI.getUserOrders(),
          wishlistAPI.getWishlist(),
        ]);
        setOrders(ordersRes.data || []);
        setWishlistCount((wishRes.data || []).length);
      } catch {
        // Non-blocking
      } finally {
        setLoading(false);
      }
    };
    fetchAccountData();
  }, []);

  const savedAddresses = useMemo(() => {
    const seen = new Set();
    const list = [];
    for (const o of orders) {
      const key = `${o.shippingAddress}|${o.shippingCity}|${o.shippingZipCode}`;
      if (o.shippingAddress && !seen.has(key)) {
        seen.add(key);
        list.push({
          id: o.id,
          name: o.shippingName,
          address: o.shippingAddress,
          city: o.shippingCity,
          state: o.shippingState,
          zip: o.shippingZipCode,
          phone: o.shippingPhone,
        });
      }
    }
    return list;
  }, [orders]);

  const totalSpent = useMemo(
    () => orders.reduce((sum, o) => sum + Number(o.totalAmount || 0), 0),
    [orders]
  );

  return (
    <div className="profile-page container">
      <div className="profile-banner">
        <div className="profile-banner-user">
          <div className="profile-avatar-lg">
            {(user?.fullName || user?.username || 'U').charAt(0).toUpperCase()}
          </div>
          <div>
            <h1>{user?.fullName || user?.username}</h1>
            <p className="profile-handle">@{user?.username} · {user?.email}</p>
            <div className="profile-roles">
              {user?.roles?.map((role) => (
                <span key={role} className="role-pill">
                  <Shield size={12} /> {role.replace('ROLE_', '')}
                </span>
              ))}
            </div>
          </div>
        </div>

        <div className="profile-banner-actions">
          {isAdmin() && (
            <Link to="/admin" className="btn btn-primary btn-sm">
              <LayoutDashboard size={15} /> Admin Dashboard
            </Link>
          )}
          <button
            type="button"
            className="btn btn-outline-light btn-sm"
            onClick={() => setConfirmLogout(true)}
          >
            <LogOut size={15} /> Sign Out
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="profile-stats-grid">
        <Link to="/orders" className="profile-stat-card">
          <span className="p-stat-icon blue"><Package size={20} /></span>
          <div>
            <strong>{loading ? '—' : orders.length}</strong>
            <span>Total Orders</span>
          </div>
        </Link>
        <Link to="/wishlist" className="profile-stat-card">
          <span className="p-stat-icon rose"><Heart size={20} /></span>
          <div>
            <strong>{loading ? '—' : wishlistCount}</strong>
            <span>Saved Items</span>
          </div>
        </Link>
        <Link to="/cart" className="profile-stat-card">
          <span className="p-stat-icon navy"><ShoppingCart size={20} /></span>
          <div>
            <strong>{cartCount}</strong>
            <span>In Cart</span>
          </div>
        </Link>
        <div className="profile-stat-card">
          <span className="p-stat-icon green"><Shield size={20} /></span>
          <div>
            <strong>${totalSpent.toFixed(2)}</strong>
            <span>Total Ordered</span>
          </div>
        </div>
      </div>

      <div className="profile-content-grid">
        {/* Personal Details */}
        <section className="profile-card">
          <div className="profile-card-head">
            <h2><User size={18} /> Personal Details</h2>
          </div>

          <div className="details-list">
            <div className="detail-row">
              <span>Full Name</span>
              <strong>{user?.fullName || 'Not provided'}</strong>
            </div>
            <div className="detail-row">
              <span>Username</span>
              <strong>{user?.username}</strong>
            </div>
            <div className="detail-row">
              <span><Mail size={14} /> Email Address</span>
              <strong>{user?.email}</strong>
            </div>
            <div className="detail-row">
              <span>Account Role</span>
              <strong>{user?.roles?.map((r) => r.replace('ROLE_', '')).join(', ')}</strong>
            </div>
          </div>

          <div className="alert-banner alert-info" style={{ marginTop: '16px' }}>
            <Info size={17} style={{ flexShrink: 0, marginTop: '2px' }} />
            <span>
              Account editing is read-only because the backend does not expose a profile update endpoint (<code>/api/users/profile</code>).
            </span>
          </div>
        </section>

        {/* Address Book from Past Orders */}
        <section className="profile-card">
          <div className="profile-card-head">
            <h2><MapPin size={18} /> Shipping Addresses</h2>
          </div>

          {loading ? (
            <p className="muted-copy">Loading addresses...</p>
          ) : savedAddresses.length === 0 ? (
            <div className="address-empty">
              <p>No shipping addresses recorded yet. Addresses used during checkout will appear here.</p>
              <Link to="/products" className="btn btn-secondary btn-sm">Browse Products</Link>
            </div>
          ) : (
            <div className="addresses-list">
              {savedAddresses.map((addr) => (
                <div key={addr.id} className="address-item">
                  <strong>{addr.name}</strong>
                  <p>{addr.address}</p>
                  <p>{addr.city}, {addr.state} {addr.zip}</p>
                  {addr.phone && <span>Phone: {addr.phone}</span>}
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      <ConfirmDialog
        open={confirmLogout}
        title="Sign Out of ShopSphere?"
        message="You will need to sign in again to access your cart, wishlist, and order history."
        confirmText="Sign Out"
        onConfirm={() => {
          logout();
          setConfirmLogout(false);
          navigate('/');
        }}
        onCancel={() => setConfirmLogout(false)}
      />
    </div>
  );
}
