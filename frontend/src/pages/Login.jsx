import { useState } from 'react';
import { Lock, User, Compass, Sparkles } from 'lucide-react';
import { ErrorBanner } from './Generator';

const Login = ({ onLogin, onToggle }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!username.trim() || !password.trim()) {
      setError('Please enter both username and password.');
      return;
    }

    setLoading(true);
    setError('');

    // Small timeout for loading/shimmer effect transition
    setTimeout(() => {
      const success = onLogin(username.trim(), password.trim());
      setLoading(false);
      if (!success) {
        setError('Invalid username or password. Please try again.');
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
        <div style={{ marginBottom: '32px' }}>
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
            AI-Powered Trip Cost Breakdown Narrator
          </p>
        </div>

        {/* Login Form */}
        <form onSubmit={handleSubmit}>
          {error && <ErrorBanner message={error} />}

          <div className="form-group" style={{ textAlign: 'left' }}>
            <label className="form-label" htmlFor="username" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <User size={14} className="text-accent" />
              <span>Username</span>
            </label>
            <input
              id="username"
              type="text"
              className="form-input"
              placeholder="Enter your username"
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
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              disabled={loading}
              required
              style={{ paddingLeft: '16px' }}
            />
          </div>

          <button 
            type="submit" 
            className="btn btn-primary btn-3d" 
            disabled={loading || !username.trim() || !password.trim()}
            style={{ width: '100%', marginTop: '8px', padding: '14px' }}
          >
            {loading ? (
              <>
                <div className="btn-spinner animate-spin" style={{ marginRight: '8px' }}></div>
                <span>Signing In...</span>
              </>
            ) : (
              <>
                <Sparkles className="btn-icon" size={16} />
                <span>Sign In to Portal</span>
              </>
            )}
          </button>
        </form>

        {/* Signup Link */}
        <div style={{ marginTop: '20px', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
          Don't have an account?{' '}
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
            Sign Up
          </button>
        </div>

        {/* Credentials Assistant Banner */}
        <div 
          style={{ 
            marginTop: '28px', 
            padding: '12px 16px', 
            borderRadius: '12px', 
            background: 'rgba(255,255,255,0.02)', 
            border: '1px solid var(--border-color)', 
            fontSize: '0.8rem', 
            color: 'var(--text-muted)',
            textAlign: 'left'
          }}
        >
          <div style={{ fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '4px' }}>Demo Access Credentials</div>
          <div>Username: <strong style={{ color: 'var(--accent-primary)' }}>admin</strong></div>
          <div>Password: <strong style={{ color: 'var(--accent-primary)' }}>password</strong></div>
        </div>
      </div>
    </div>
  );
};

export default Login;
