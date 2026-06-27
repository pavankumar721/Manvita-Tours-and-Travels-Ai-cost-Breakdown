import { useState } from 'react';
import { Lock, User, Compass, Sparkles } from 'lucide-react';
import { ErrorBanner } from './Generator';

const Signup = ({ onSignup, onToggle }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!username.trim() || !password.trim() || !confirmPassword.trim()) {
      setError('Please fill in all fields.');
      return;
    }

    if (username.trim().length < 3) {
      setError('Username must be at least 3 characters long.');
      return;
    }

    if (password.trim().length < 4) {
      setError('Password must be at least 4 characters long.');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setLoading(true);
    setError('');
    setSuccessMessage('');

    // Shimmer/loading simulation
    setTimeout(() => {
      const res = onSignup(username.trim(), password.trim());
      setLoading(false);
      if (res.success) {
        setSuccessMessage('Account created successfully! Redirecting to login...');
        setTimeout(() => {
          onToggle();
        }, 1500);
      } else {
        setError(res.message || 'Signup failed. Please try again.');
      }
    }, 1000);
  };

  return (
    <div 
      className="login-page-container animated-fade-in" 
      style={{ 
        display: 'flex', 
        justifyContent: 'center', 
        alignItems: 'center', 
        minHeight: '100vh', 
        width: '100vw', 
        position: 'absolute', 
        top: 0, 
        left: 0,
        backgroundColor: 'var(--bg-primary)',
        zIndex: 9999
      }}
    >
      <div 
        className="glass-panel glass-panel-3d glow-effect-3d animated-scale-up" 
        style={{ 
          width: '100%', 
          maxWidth: '420px', 
          padding: '40px 30px', 
          textAlign: 'center', 
          borderRadius: '24px', 
          border: '1px solid var(--border-color)',
          boxShadow: 'var(--card-shadow)'
        }}
      >
        {/* Brand Header */}
        <div style={{ marginBottom: '24px' }}>
          <div 
            className="float-effect" 
            style={{ 
              display: 'inline-flex', 
              alignItems: 'center', 
              justifyContent: 'center', 
              width: '64px', 
              height: '64px', 
              borderRadius: '16px', 
              background: 'rgba(14, 165, 233, 0.1)', 
              border: '1px solid var(--border-color)',
              marginBottom: '16px' 
            }}
          >
            <Compass className="brand-icon" style={{ width: '36px', height: '36px', color: 'var(--accent-primary)' }} />
          </div>
          <h1 className="brand-name" style={{ fontSize: '2rem', marginBottom: '8px' }}>Manivtha</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
            Create Your Account
          </p>
        </div>

        {/* Signup Form */}
        <form onSubmit={handleSubmit}>
          {error && <ErrorBanner message={error} />}
          {successMessage && (
            <div 
              style={{ 
                padding: '12px', 
                borderRadius: '10px', 
                backgroundColor: 'rgba(16, 185, 129, 0.08)', 
                border: '1px solid var(--accent-success)', 
                color: 'var(--accent-success)', 
                fontSize: '0.85rem', 
                marginBottom: '16px', 
                textAlign: 'left' 
              }}
            >
              {successMessage}
            </div>
          )}

          <div className="form-group" style={{ textAlign: 'left' }}>
            <label className="form-label" htmlFor="username" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <User size={14} className="text-accent" />
              <span>Username</span>
            </label>
            <input
              id="username"
              type="text"
              className="form-input"
              placeholder="Create username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              disabled={loading}
              required
              style={{ paddingLeft: '16px' }}
            />
          </div>

          <div className="form-group" style={{ textAlign: 'left' }}>
            <label className="form-label" htmlFor="password" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Lock size={14} className="text-accent" />
              <span>Password</span>
            </label>
            <input
              id="password"
              type="password"
              className="form-input"
              placeholder="Create password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              disabled={loading}
              required
              style={{ paddingLeft: '16px' }}
            />
          </div>

          <div className="form-group" style={{ textAlign: 'left' }}>
            <label className="form-label" htmlFor="confirmPassword" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Lock size={14} className="text-accent" />
              <span>Confirm Password</span>
            </label>
            <input
              id="confirmPassword"
              type="password"
              className="form-input"
              placeholder="Confirm password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              disabled={loading}
              required
              style={{ paddingLeft: '16px' }}
            />
          </div>

          <button 
            type="submit" 
            className="btn btn-primary btn-3d" 
            disabled={loading || !username.trim() || !password.trim() || !confirmPassword.trim()}
            style={{ width: '100%', marginTop: '8px', padding: '14px' }}
          >
            {loading ? (
              <>
                <div className="btn-spinner animate-spin" style={{ marginRight: '8px' }}></div>
                <span>Creating Account...</span>
              </>
            ) : (
              <>
                <Sparkles className="btn-icon" size={16} />
                <span>Sign Up Account</span>
              </>
            )}
          </button>
        </form>

        {/* Back to Login Link */}
        <div style={{ marginTop: '24px', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
          Already have an account?{' '}
          <button 
            type="button" 
            onClick={onToggle} 
            style={{ 
              background: 'none', 
              border: 'none', 
              color: 'var(--accent-primary)', 
              fontWeight: 600, 
              cursor: 'pointer', 
              padding: 0,
              textDecoration: 'underline'
            }}
          >
            Sign In
          </button>
        </div>
      </div>
    </div>
  );
};

export default Signup;
