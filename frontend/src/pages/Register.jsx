import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { User, Mail, Lock, Eye, EyeOff, ShoppingBag, ShieldCheck, ArrowRight, BadgeCheck } from 'lucide-react';
import { authAPI } from '../services/api';
import toast from 'react-hot-toast';
import '../styles/Auth.css';

export default function Register() {
  const [form, setForm] = useState({ fullName: '', username: '', email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: '' }));
  };

  const validate = () => {
    const next = {};
    if (!form.fullName.trim()) next.fullName = 'Full name is required';
    if (form.username.trim().length < 3) next.username = 'Username must be at least 3 characters';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) next.email = 'Enter a valid email address';
    if (form.password.length < 6) next.password = 'Password must be at least 6 characters';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setApiError('');
    if (!validate()) return;

    setLoading(true);
    try {
      await authAPI.register({
        fullName: form.fullName.trim(),
        username: form.username.trim(),
        email: form.email.trim(),
        password: form.password,
      });
      toast.success('Account created! Please sign in.');
      navigate('/login');
    } catch (err) {
      const msg = err.response?.data?.message || 'Registration failed. Please check your details.';
      setApiError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page container">
      <div className="auth-card">
        <div className="auth-brand-panel">
          <Link to="/" className="auth-brand-logo">
            <span className="auth-logo-mark"><ShoppingBag size={20} /></span>
            <span>ShopSphere</span>
          </Link>

          <div className="auth-brand-copy">
            <h2>Create your ShopSphere account</h2>
            <p>Join thousands of shoppers enjoying fast shipping, saved wishlists, and real-time order updates.</p>
          </div>

          <div className="auth-brand-footer">
            <ShieldCheck size={17} />
            <span>Free shipping automatically on orders over $100</span>
          </div>
        </div>

        <div className="auth-form-panel">
          <form onSubmit={handleSubmit} className="auth-form" noValidate>
            <div className="auth-form-head">
              <h1>Create Account</h1>
              <p>Fill in your information to get started</p>
            </div>

            {apiError && <div className="alert-banner alert-error">{apiError}</div>}

            <div className="auth-field">
              <label htmlFor="reg-fullname">Full Name</label>
              <div className={`auth-input-wrap ${errors.fullName ? 'has-error' : ''}`}>
                <BadgeCheck size={17} className="auth-input-icon" />
                <input
                  id="reg-fullname"
                  name="fullName"
                  type="text"
                  placeholder="Kamal Nath"
                  value={form.fullName}
                  onChange={handleChange}
                  required
                />
              </div>
              {errors.fullName && <span className="field-error">{errors.fullName}</span>}
            </div>

            <div className="auth-field">
              <label htmlFor="reg-username">Username</label>
              <div className={`auth-input-wrap ${errors.username ? 'has-error' : ''}`}>
                <User size={17} className="auth-input-icon" />
                <input
                  id="reg-username"
                  name="username"
                  type="text"
                  placeholder="Choose a username (min 3 chars)"
                  value={form.username}
                  onChange={handleChange}
                  required
                />
              </div>
              {errors.username && <span className="field-error">{errors.username}</span>}
            </div>

            <div className="auth-field">
              <label htmlFor="reg-email">Email Address</label>
              <div className={`auth-input-wrap ${errors.email ? 'has-error' : ''}`}>
                <Mail size={17} className="auth-input-icon" />
                <input
                  id="reg-email"
                  name="email"
                  type="email"
                  placeholder="you@example.com"
                  value={form.email}
                  onChange={handleChange}
                  required
                />
              </div>
              {errors.email && <span className="field-error">{errors.email}</span>}
            </div>

            <div className="auth-field">
              <label htmlFor="reg-password">Password</label>
              <div className={`auth-input-wrap ${errors.password ? 'has-error' : ''}`}>
                <Lock size={17} className="auth-input-icon" />
                <input
                  id="reg-password"
                  name="password"
                  type={showPass ? 'text' : 'password'}
                  placeholder="At least 6 characters"
                  value={form.password}
                  onChange={handleChange}
                  required
                />
                <button
                  type="button"
                  className="auth-eye-btn"
                  onClick={() => setShowPass(!showPass)}
                  aria-label={showPass ? 'Hide password' : 'Show password'}
                >
                  {showPass ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
              {errors.password && <span className="field-error">{errors.password}</span>}
            </div>

            <button type="submit" className="btn btn-primary btn-lg auth-submit-btn" disabled={loading}>
              {loading ? 'Creating Account...' : <>Create Account <ArrowRight size={17} /></>}
            </button>

            <p className="auth-switch-text">
              Already have an account? <Link to="/login">Sign In</Link>
            </p>
          </form>
        </div>
      </div>
    </div>
  );
}
