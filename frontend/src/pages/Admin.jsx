import { useState, useEffect, useCallback } from 'react';
import { Users, Star, TrendingUp, Compass, Award, RefreshCw, ShieldAlert, KeyRound } from 'lucide-react';
import { api } from '../api';

const Admin = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  
  // Security Gate States
  const [isAuthorized, setIsAuthorized] = useState(false);
  const [passcode, setPasscode] = useState('');
  const [gateError, setGateError] = useState('');

  const fetchAnalytics = useCallback(async () => {
    try {
      const data = await api.getAdminAnalytics();
      setStats(data);
    } catch (err) {
      console.error('Error fetching analytics:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isAuthorized) {
      setTimeout(() => {
        fetchAnalytics();
      }, 0);
    }
  }, [isAuthorized, fetchAnalytics]);

  const handleGateSubmit = (e) => {
    e.preventDefault();
    const cleanCode = passcode.trim();
    const expectedCode = import.meta.env.VITE_ADMIN_PASSCODE || '7219';
    const expectedBackupCode = import.meta.env.VITE_ADMIN_BACKUP_PASSCODE || 'MANIVTHA_ADMIN_99';
    
    if (cleanCode === expectedCode || cleanCode === expectedBackupCode) {
      setLoading(true);
      setIsAuthorized(true);
      setGateError('');
    } else {
      setGateError('Access Denied. Invalid internal passcode.');
    }
  };

  // If not authorized, show security gate card
  if (!isAuthorized) {
    return (
      <div className="admin-gate-view animated-fade-in" style={{ display: 'flex', flex: 1, justifyContent: 'center', alignItems: 'center', minHeight: '80vh', padding: '20px' }}>
        <div 
          className="glass-panel glass-panel-3d glow-effect-3d" 
          style={{ 
            maxWidth: '440px', 
            width: '100%', 
            padding: '40px 32px', 
            textAlign: 'center',
            border: '1px solid rgba(99,102,241,0.25)',
            boxShadow: '0 20px 40px rgba(0,0,0,0.4)'
          }}
        >
          <div style={{ display: 'inline-flex', padding: '16px', borderRadius: '50%', backgroundColor: 'rgba(99, 102, 241, 0.12)', marginBottom: '24px' }}>
            <KeyRound style={{ color: 'var(--accent-primary)' }} size={36} />
          </div>

          <h1 style={{ fontSize: '1.6rem', fontWeight: 700, color: 'var(--text-primary)', margin: '0 0 8px' }}>
            Internal Admin Gate
          </h1>
          
          <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', lineHeight: 1.5, margin: '0 0 28px' }}>
            Access restricted to internal staff of Manivtha Tours & Travels. Enter passcode to authorize this session.
          </p>

          <form onSubmit={handleGateSubmit}>
            <div className="form-group" style={{ marginBottom: '20px' }}>
              <input
                type="password"
                className="form-input"
                placeholder="Enter Access Passcode..."
                value={passcode}
                onChange={(e) => setPasscode(e.target.value)}
                style={{ textAlign: 'center', letterSpacing: '4px', fontSize: '1.1rem' }}
                autoFocus
                required
              />
            </div>

            {gateError && (
              <div 
                className="error-message glass-panel animated-fade-in" 
                style={{ 
                  display: 'flex', 
                  alignItems: 'center', 
                  gap: '8px', 
                  padding: '12px', 
                  marginBottom: '20px', 
                  fontSize: '0.85rem',
                  border: '1px solid var(--accent-error)',
                  backgroundColor: 'rgba(239, 68, 68, 0.05)'
                }}
              >
                <ShieldAlert style={{ color: 'var(--accent-error)', flexShrink: 0 }} size={16} />
                <span style={{ color: 'var(--text-primary)' }}>{gateError}</span>
              </div>
            )}

            <button 
              type="submit" 
              className="btn btn-primary btn-3d" 
              style={{ width: '100%', padding: '14px' }}
            >
              <span>Authorize Access</span>
            </button>
          </form>
        </div>
      </div>
    );
  }

  // If loading after authorization
  if (loading) {
    return (
      <div className="analytics-view animated-fade-in">
        <div className="view-header">
          <h1 className="title-large">Admin Panel</h1>
          <p className="subtitle-large">Loading system performance metrics and analytics...</p>
        </div>
        <div className="glass-panel loading-state animated-scale-up">
          <RefreshCw className="animate-spin text-accent" size={36} />
          <p className="mt-2 text-secondary">Analyzing database logs...</p>
        </div>
      </div>
    );
  }

  const averageRatingNum = parseFloat(stats?.averageRating) || 0;
  const ratingPercentage = (averageRatingNum / 5) * 100;

  return (
    <div className="analytics-view animated-fade-in">
      <div className="view-header">
        <h1 className="title-large">Admin Analytics</h1>
        <p className="subtitle-large">Monitor AI generation, system utilization, destination statistics, and feedback.</p>
      </div>

      {/* Analytics KPI Overview Cards */}
      <div className="analytics-grid mb-6">
        {/* Generations Card */}
        <div className="analytics-card glass-panel glass-panel-3d glow-effect-3d">
          <div className="analytics-card-icon-wrapper bg-indigo" style={{ backgroundColor: 'rgba(99, 102, 241, 0.15)', padding: '12px', borderRadius: '12px' }}>
            <TrendingUp style={{ color: 'var(--accent-primary)' }} size={24} />
          </div>
          <div className="analytics-card-details" style={{ textAlign: 'left', marginLeft: '12px' }}>
            <h3 className="analytics-card-label" style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', margin: 0 }}>Total Generations</h3>
            <div className="analytics-card-value" style={{ fontSize: '1.8rem', fontWeight: 700, color: 'var(--text-primary)', margin: '4px 0' }}>
              {stats?.totalGenerations || 0}
            </div>
            <p className="analytics-card-change" style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', margin: 0 }}>Narrations Generated</p>
          </div>
        </div>

        {/* Feedback Count Card */}
        <div className="analytics-card glass-panel glass-panel-3d glow-effect-3d" style={{ animationDelay: '0.1s' }}>
          <div className="analytics-card-icon-wrapper bg-cyan" style={{ backgroundColor: 'rgba(6, 182, 212, 0.15)', padding: '12px', borderRadius: '12px' }}>
            <Users style={{ color: 'var(--accent-secondary)' }} size={24} />
          </div>
          <div className="analytics-card-details" style={{ textAlign: 'left', marginLeft: '12px' }}>
            <h3 className="analytics-card-label" style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', margin: 0 }}>Total Feedback</h3>
            <div className="analytics-card-value" style={{ fontSize: '1.8rem', fontWeight: 700, color: 'var(--text-primary)', margin: '4px 0' }}>
              {stats?.totalFeedback || 0}
            </div>
            <p className="analytics-card-change" style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', margin: 0 }}>Collected Ratings</p>
          </div>
        </div>

        {/* Average Rating Card */}
        <div className="analytics-card glass-panel glass-panel-3d glow-effect-3d" style={{ animationDelay: '0.2s' }}>
          <div className="analytics-card-icon-wrapper bg-amber" style={{ backgroundColor: 'rgba(245, 158, 11, 0.15)', padding: '12px', borderRadius: '12px' }}>
            <Star style={{ color: 'var(--accent-warning)' }} size={24} />
          </div>
          <div className="analytics-card-details" style={{ textAlign: 'left', marginLeft: '12px' }}>
            <h3 className="analytics-card-label" style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', margin: 0 }}>Average Rating</h3>
            <div className="analytics-card-value" style={{ fontSize: '1.8rem', fontWeight: 700, color: 'var(--text-primary)', margin: '4px 0' }}>
              {averageRatingNum > 0 ? averageRatingNum.toFixed(2) : 'N/A'}
              {averageRatingNum > 0 && <span style={{ fontSize: '1rem', fontWeight: 500, color: 'var(--text-secondary)' }}> / 5.0</span>}
            </div>
            <div className="analytics-rating-stars mt-1" style={{ display: 'flex', gap: '2px' }}>
              {[1, 2, 3, 4, 5].map((star) => (
                <Star
                  key={star}
                  size={14}
                  style={{
                    color: averageRatingNum >= star ? 'var(--accent-warning)' : 'var(--text-muted)',
                    fill: averageRatingNum >= star ? 'var(--accent-warning)' : 'transparent'
                  }}
                />
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="view-body-grid">
        {/* Popular Destinations bar chart */}
        <div className="chart-section glass-panel glass-panel-3d glow-effect-3d" style={{ padding: '24px' }}>
          <div className="chart-header-row mb-4" style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
            <Compass size={20} className="text-secondary" />
            <h2 className="section-title" style={{ margin: 0 }}>Top Trip Destinations</h2>
          </div>
          <p className="section-desc mb-6" style={{ textAlign: 'left' }}>Most frequent destinations submitted for cost breakdown narrations.</p>

          {!stats?.topInputs || stats.topInputs.length === 0 ? (
            <div className="empty-chart-state py-10 text-center" style={{ padding: '40px 0' }}>
              <Compass className="text-muted mx-auto float-effect" size={36} />
              <p className="text-secondary mt-2">No destination statistics available yet.</p>
            </div>
          ) : (
            <div className="chart-container" style={{ display: 'flex', flexDirection: 'column', gap: '16px', marginTop: '20px' }}>
              {stats.topInputs.map(([destName, count], idx) => {
                const maxCount = stats.topInputs[0]?.[1] || 1;
                const barWidth = `${(count / maxCount) * 100}%`;
                return (
                  <div 
                    key={destName} 
                    className="chart-bar-row animated-slide-in"
                    style={{ animationDelay: `${idx * 0.1}s`, display: 'flex', alignItems: 'center', gap: '12px' }}
                  >
                    <span className="chart-bar-label" title={destName} style={{ width: '100px', textAlign: 'right', fontSize: '0.85rem', fontWeight: 500, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {destName}
                    </span>
                    <div className="chart-bar-outer" style={{ flex: 1, height: '14px', backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: '999px', overflow: 'hidden' }}>
                      <div 
                        className="chart-bar-inner" 
                        style={{ 
                          width: barWidth,
                          height: '100%',
                          borderRadius: '999px',
                          background: `linear-gradient(90deg, var(--accent-primary), var(--accent-secondary))`
                        }}
                      ></div>
                    </div>
                    <span className="chart-bar-value" style={{ width: '30px', textAlign: 'left', fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-primary)' }}>
                      {count}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Quality Rating Circular Gauge */}
        <div className="gauge-section glass-panel glass-panel-3d glow-effect-3d" style={{ padding: '24px', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <div className="chart-header-row mb-4" style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px', width: '100%' }}>
            <Award size={20} className="text-accent" />
            <h2 className="section-title" style={{ margin: 0 }}>Quality Performance</h2>
          </div>
          <p className="section-desc mb-6 text-center" style={{ margin: '0 0 24px' }}>Summary evaluation of customer satisfaction with AI narration.</p>

          <div className="gauge-outer-circle" style={{ position: 'relative', width: '160px', height: '160px', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
            <svg className="gauge-svg" width="160" height="160" viewBox="0 0 160 160">
              <circle 
                className="gauge-circle-bg" 
                cx="80" 
                cy="80" 
                r="70" 
                fill="none" 
                stroke="rgba(255,255,255,0.05)"
                strokeWidth="10"
              />
              <circle 
                className="gauge-circle-fill" 
                cx="80" 
                cy="80" 
                r="70" 
                fill="none" 
                stroke="var(--accent-primary)"
                strokeWidth="10"
                strokeDasharray={2 * Math.PI * 70}
                strokeDashoffset={2 * Math.PI * 70 * (1 - ratingPercentage / 100)}
                transform="rotate(-90 80 80)"
                style={{
                  transition: 'stroke-dashoffset 1s ease-out',
                  strokeLinecap: 'round'
                }}
              />
            </svg>
            <div className="gauge-text-overlay" style={{ position: 'absolute', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
              <span className="gauge-value" style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--text-primary)' }}>
                {averageRatingNum > 0 ? `${(ratingPercentage).toFixed(0)}%` : '0%'}
              </span>
              <span className="gauge-label" style={{ fontSize: '0.72rem', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.8px', marginTop: '2px' }}>
                Score
              </span>
            </div>
          </div>

          <p className="gauge-summary-text mt-6 text-center text-secondary" style={{ marginTop: '24px', fontSize: '0.88rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
            {averageRatingNum >= 4.0 ? (
              <strong style={{ color: 'var(--accent-success)' }}>Excellent Quality: The AI is delivering outstanding customer communication.</strong>
            ) : averageRatingNum >= 3.0 ? (
              <strong style={{ color: 'var(--accent-primary)' }}>Good Performance: The explanations are clear and meet quality guidelines.</strong>
            ) : averageRatingNum > 0 ? (
              <strong style={{ color: 'var(--accent-error)' }}>Action Needed: Prompt tuning recommended to address quality gaps.</strong>
            ) : (
              'Waiting for customer rating submissions.'
            )}
          </p>
        </div>
      </div>
    </div>
  );
};

export default Admin;
