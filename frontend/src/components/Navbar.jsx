import { useState, useEffect, useRef } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  ShoppingBag,
  ShoppingCart,
  Heart,
  User,
  Search,
  Menu,
  X,
  Package,
  LogOut,
  LayoutDashboard,
  ChevronDown,
  Truck,
  UserCircle,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { categoryAPI } from '../services/api';
import '../styles/Navbar.css';

export default function Navbar() {
  const { user, logout, isAdmin } = useAuth();
  const { cartCount } = useCart();
  const navigate = useNavigate();

  const [searchQuery, setSearchQuery] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [catOpen, setCatOpen] = useState(false);
  const [categories, setCategories] = useState([]);

  const profileRef = useRef(null);
  const catRef = useRef(null);

  useEffect(() => {
    categoryAPI.getAll()
      .then((res) => setCategories(res.data || []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setProfileOpen(false);
      }
      if (catRef.current && !catRef.current.contains(e.target)) {
        setCatOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/products?search=${encodeURIComponent(searchQuery.trim())}`);
      setSearchQuery('');
      setMenuOpen(false);
    } else {
      navigate('/products');
    }
  };

  const handleLogout = () => {
    logout();
    setProfileOpen(false);
    setMenuOpen(false);
    navigate('/');
  };

  return (
    <header className="site-header">
      {/* Announcement Bar */}
      <div className="announcement-bar">
        <div className="container announcement-inner">
          <span className="announcement-item">
            <Truck size={14} /> Free Express Shipping on Orders Above $100
          </span>
          <span className="announcement-sep">•</span>
          <span className="announcement-item announcement-hide-mobile">
            30-Day Hassle-Free Returns &amp; 1-Year Warranty
          </span>
        </div>
      </div>

      {/* Main Sticky Navigation */}
      <nav className="navbar" aria-label="Main navigation">
        <div className="container nav-container">
          <Link to="/" className="nav-logo" onClick={() => setMenuOpen(false)}>
            <span className="logo-mark">
              <ShoppingBag size={19} />
            </span>
            <span className="logo-text">ShopSphere</span>
          </Link>

          <form className="nav-search" onSubmit={handleSearch} role="search">
            <Search size={17} className="search-icon" />
            <input
              type="search"
              placeholder="Search products, brands, or categories..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              aria-label="Search products"
            />
            <button type="submit" className="search-submit-btn">Search</button>
          </form>

          <div className="nav-desktop-links">
            <NavLink to="/" end className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
              Home
            </NavLink>
            <NavLink to="/products" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
              Shop
            </NavLink>

            <div className="nav-dropdown" ref={catRef}>
              <button
                type="button"
                className="nav-item nav-dropdown-trigger"
                onClick={() => setCatOpen(!catOpen)}
                aria-expanded={catOpen}
              >
                Categories <ChevronDown size={15} />
              </button>
              {catOpen && (
                <div className="nav-dropdown-panel">
                  <Link
                    to="/products"
                    className="nav-dropdown-item"
                    onClick={() => setCatOpen(false)}
                  >
                    All Categories
                  </Link>
                  {categories.map((cat) => (
                    <Link
                      key={cat.id}
                      to={`/products?category=${cat.id}`}
                      className="nav-dropdown-item"
                      onClick={() => setCatOpen(false)}
                    >
                      {cat.name}
                    </Link>
                  ))}
                </div>
              )}
            </div>

            <Link to="/products?sort=createdAt-desc" className="nav-item">
              New Arrivals
            </Link>
          </div>

          <div className="nav-actions">
            <Link to="/wishlist" className="nav-icon-btn" title="Wishlist" aria-label="Wishlist">
              <Heart size={20} />
            </Link>

            <Link to="/cart" className="nav-icon-btn nav-cart-btn" title="Shopping Cart" aria-label="Shopping Cart">
              <ShoppingCart size={20} />
              {cartCount > 0 && <span className="cart-badge">{cartCount}</span>}
            </Link>

            {user ? (
              <div className="profile-dropdown" ref={profileRef}>
                <button
                  type="button"
                  className="profile-trigger"
                  onClick={() => setProfileOpen(!profileOpen)}
                  aria-expanded={profileOpen}
                >
                  <span className="profile-avatar">
                    {(user.fullName || user.username || 'U').charAt(0).toUpperCase()}
                  </span>
                  <span className="profile-name">{user.username}</span>
                  <ChevronDown size={14} />
                </button>

                {profileOpen && (
                  <div className="profile-menu">
                    <div className="profile-menu-header">
                      <strong>{user.fullName || user.username}</strong>
                      <span>{user.email}</span>
                    </div>
                    <Link to="/profile" className="profile-menu-item" onClick={() => setProfileOpen(false)}>
                      <UserCircle size={16} /> My Profile
                    </Link>
                    <Link to="/orders" className="profile-menu-item" onClick={() => setProfileOpen(false)}>
                      <Package size={16} /> My Orders
                    </Link>
                    <Link to="/wishlist" className="profile-menu-item" onClick={() => setProfileOpen(false)}>
                      <Heart size={16} /> Wishlist
                    </Link>
                    {isAdmin() && (
                      <Link to="/admin" className="profile-menu-item admin-link" onClick={() => setProfileOpen(false)}>
                        <LayoutDashboard size={16} /> Admin Dashboard
                      </Link>
                    )}
                    <div className="profile-menu-divider" />
                    <button type="button" className="profile-menu-item logout-item" onClick={handleLogout}>
                      <LogOut size={16} /> Sign Out
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="nav-auth-actions">
                <Link to="/login" className="nav-login-btn">Sign In</Link>
                <Link to="/register" className="nav-signup-btn">Sign Up</Link>
              </div>
            )}

            <button
              type="button"
              className="menu-toggle"
              onClick={() => setMenuOpen(!menuOpen)}
              aria-label="Toggle mobile menu"
              aria-expanded={menuOpen}
            >
              {menuOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {menuOpen && (
          <div className="mobile-drawer">
            <form className="mobile-search" onSubmit={handleSearch}>
              <Search size={16} className="search-icon" />
              <input
                type="search"
                placeholder="Search products, brands..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </form>

            <div className="mobile-links">
              <Link to="/" onClick={() => setMenuOpen(false)}>Home</Link>
              <Link to="/products" onClick={() => setMenuOpen(false)}>Shop All</Link>
              <Link to="/products?sort=createdAt-desc" onClick={() => setMenuOpen(false)}>New Arrivals</Link>
              {categories.length > 0 && (
                <div className="mobile-categories">
                  <span className="mobile-cat-label">Categories</span>
                  <div className="mobile-cat-pills">
                    {categories.map((cat) => (
                      <Link
                        key={cat.id}
                        to={`/products?category=${cat.id}`}
                        onClick={() => setMenuOpen(false)}
                      >
                        {cat.name}
                      </Link>
                    ))}
                  </div>
                </div>
              )}

              {user ? (
                <>
                  <Link to="/profile" onClick={() => setMenuOpen(false)}>
                    <User size={16} /> My Profile ({user.username})
                  </Link>
                  <Link to="/orders" onClick={() => setMenuOpen(false)}>
                    <Package size={16} /> My Orders
                  </Link>
                  <Link to="/wishlist" onClick={() => setMenuOpen(false)}>
                    <Heart size={16} /> Wishlist
                  </Link>
                  {isAdmin() && (
                    <Link to="/admin" onClick={() => setMenuOpen(false)}>
                      <LayoutDashboard size={16} /> Admin Dashboard
                    </Link>
                  )}
                  <button type="button" className="mobile-logout-btn" onClick={handleLogout}>
                    <LogOut size={16} /> Sign Out
                  </button>
                </>
              ) : (
                <div className="mobile-auth-row">
                  <Link to="/login" className="btn btn-secondary btn-sm" onClick={() => setMenuOpen(false)}>
                    Sign In
                  </Link>
                  <Link to="/register" className="btn btn-primary btn-sm" onClick={() => setMenuOpen(false)}>
                    Create Account
                  </Link>
                </div>
              )}
            </div>
          </div>
        )}
      </nav>
    </header>
  );
}
