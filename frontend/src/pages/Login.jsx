import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { User, Lock, Eye, EyeOff, ShoppingBag, ShieldCheck, ArrowRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { authAPI } from '../services/api';
import toast from 'react-hot-toast';
import '../styles/Auth.css';

export default function Login() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (!username.trim() || !password) {
      setErrorMsg('Please enter both your username and password.');
      return;
    }

    setLoading(true);
    try {
      const res = await authAPI.login({ username: username.trim(), password });
      login(res.data);
      toast.success(`Welcome back, ${res.data.fullName || res.data.username}!`);
      navigate('/');
    } catch (err) {
      const msg = err.response?.data?.message || 'Invalid username or password';
      setErrorMsg(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  const fillDemoAdmin = () => {
    setUsername('admin');
    setPassword('admin123');
    setErrorMsg('');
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
            <h2>Welcome back to a smarter shopping experience</h2>
            <p>Sign in to manage your shopping cart, saved wishlist, and live order tracking.</p>
          </div>

          <div className="auth-brand-footer">
            <ShieldCheck size={17} />
            <span>Encrypted password protection &amp; JWT session security</span>
          </div>
        </div>

        <div className="auth-form-panel">
          <form onSubmit={handleSubmit} className="auth-form" noValidate>
            <div className="auth-form-head">
              <h1>Sign In</h1>
              <p>Enter your account credentials to continue</p>
            </div>

            {errorMsg && <div className="alert-banner alert-error">{errorMsg}</div>}

            <div className="auth-field">
              <label htmlFor="login-username">Username</label>
              <div className="auth-input-wrap">
                <User size={17} className="auth-input-icon" />
                <input
                  id="login-username"
                  type="text"
                  placeholder="Enter your username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  autoComplete="username"
                  required
                />
              </div>
            </div>

            <div className="auth-field">
              <label htmlFor="login-password">Password</label>
              <div className="auth-input-wrap">
                <Lock size={17} className="auth-input-icon" />
                <input
                  id="login-password"
                  type={showPass ? 'text' : 'password'}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="current-password"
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
            </div>

            <button type="submit" className="btn btn-primary btn-lg auth-submit-btn" disabled={loading}>
              {loading ? 'Signing in...' : <>Sign In <ArrowRight size={17} /></>}
            </button>

            <div className="demo-box">
              <div>
                <strong>Demo Admin Account</strong>
                <span>Username: <code>admin</code> · Password: <code>admin123</code></span>
              </div>
              <button type="button" className="btn btn-secondary btn-sm" onClick={fillDemoAdmin}>
                Auto-Fill
              </button>
            </div>

            <p className="auth-switch-text">
              New to ShopSphere? <Link to="/register">Create an account</Link>
            </p>
          </form>
        </div>
      </div>
    </div>
  );
}
