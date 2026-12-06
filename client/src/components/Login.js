import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { checkAuth, loginWithCredentials } from '../utils/auth';
import './Login.css';

const Login = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [checkingSession, setCheckingSession] = useState(true);
  const navigate = useNavigate();
  const location = useLocation();

  const requestedPath = location.state?.from?.pathname;
  const redirectTarget =
    requestedPath && requestedPath !== '/' && requestedPath !== '/login'
      ? requestedPath
      : '/kundli';

  useEffect(() => {
    let active = true;
    checkAuth().then(({ authenticated }) => {
      if (!active) return;
      if (authenticated) {
        navigate(redirectTarget, { replace: true });
      } else {
        setCheckingSession(false);
      }
    });
    return () => {
      active = false;
    };
  }, [navigate, redirectTarget]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!username.trim() || !password) {
      setError('Please enter both user name and password.');
      return;
    }

    setLoading(true);
    try {
      const result = await loginWithCredentials(username.trim(), password);
      if (!result.ok) {
        setError(result.error);
      } else {
        navigate(redirectTarget, { replace: true });
      }
    } catch (err) {
      console.error('Login error:', err);
      setError('Unable to reach server. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (checkingSession) {
    return (
      <div className="login-container">
        <div className="login-form" style={{ textAlign: 'center', color: '#4a5568' }}>
          Checking session...
        </div>
      </div>
    );
  }

  return (
    <div className="login-container">
      <form className="login-form" onSubmit={handleSubmit}>
        <div className="login-header">
          <div className="login-badge">✨</div>
          <h2>Welcome Back</h2>
          <p className="login-subtitle">Sign in to access Kundli Generator</p>
        </div>

        {error && <div className="login-error">{error}</div>}

        <div className="form-group">
          <label htmlFor="login-username">👤 User Name</label>
          <input
            type="text"
            id="login-username"
            placeholder="Enter user name"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            autoComplete="username"
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="login-password">🔒 Password</label>
          <div className="password-input-wrapper">
            <input
              type={showPassword ? 'text' : 'password'}
              id="login-password"
              placeholder="Enter password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
              required
            />
            <button
              type="button"
              className="password-toggle-btn"
              onClick={() => setShowPassword((prev) => !prev)}
            >
              {showPassword ? 'Hide' : 'Show'}
            </button>
          </div>
        </div>

        <button type="submit" className="login-btn" disabled={loading}>
          {loading ? 'Signing in...' : '✨ Login'}
        </button>
      </form>
    </div>
  );
};

export default Login;
