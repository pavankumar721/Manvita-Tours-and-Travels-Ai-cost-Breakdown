import { useState, useEffect, useCallback } from 'react';
import { BarChart3, Users, Star, TrendingUp, Compass, Award } from 'lucide-react';

const Analytics = ({ API_BASE_URL }) => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchAnalytics = useCallback(async () => {
    try {
      setLoading(true);
      const response = await fetch(`${API_BASE_URL}/api/admin/analytics`);
      const data = await response.json();
      setStats(data);
    } catch (err) {
      console.error('Error fetching analytics:', err);
    } finally {
      setLoading(false);
    }
  }, [API_BASE_URL]);

  useEffect(() => {
    setTimeout(() => {
      fetchAnalytics();
    }, 0);
  }, [fetchAnalytics]);

  if (loading) {
    return (
      <div className="analytics-view animated-fade-in">
        <div className="view-header">
          <h1 className="title-large">Admin Panel</h1>
          <p className="subtitle-large">Loading system performance metrics and analytics...</p>
        </div>
        <div className="glass-panel loading-state animated-scale-up">
          <BarChart3 className="animate-spin text-accent" size={36} />
          <p className="mt-2 text-secondary">Analyzing database logs...</p>
        </div>
      </div>
    );
  }

  const averageRatingNum = Number(stats?.averageRating) || 0;
  const ratingPercentage = (averageRatingNum / 5) * 100;

  return (
    <div className="analytics-view animated-fade-in">
      <div className="view-header">
        <h1 className="title-large">Admin Analytics</h1>
        <p className="subtitle-large">Monitor AI generation, system utilization, destination statistics, and feedback.</p>
      </div>

      {/* Overview Cards Grid */}
      <div className="analytics-grid mb-6">
        {/* Generations Card */}
        <div className="analytics-card glass-panel animated-scale-up">
          <div className="analytics-card-icon-wrapper bg-indigo">
            <TrendingUp className="text-white" size={24} />
          </div>
          <div className="analytics-card-details">
            <h3 className="analytics-card-label">Total Generations</h3>
            <div className="analytics-card-value">{stats?.totalGenerations || 0}</div>
            <p className="analytics-card-change">Narrations Generated</p>
          </div>
        </div>

        {/* Feedback Count Card */}
        <div className="analytics-card glass-panel animated-scale-up" style={{ animationDelay: '0.1s' }}>
          <div className="analytics-card-icon-wrapper bg-cyan">
            <Users className="text-white" size={24} />
          </div>
          <div className="analytics-card-details">
            <h3 className="analytics-card-label">Total Feedback</h3>
            <div className="analytics-card-value">{stats?.totalFeedback || 0}</div>
            <p className="analytics-card-change">Collected Ratings</p>
          </div>
        </div>

        {/* Rating Card */}
        <div className="analytics-card glass-panel animated-scale-up" style={{ animationDelay: '0.2s' }}>
          <div className="analytics-card-icon-wrapper bg-amber">
            <Star className="text-white" size={24} />
          </div>
          <div className="analytics-card-details">
            <h3 className="analytics-card-label">Average Rating</h3>
            <div className="analytics-card-value">
              {averageRatingNum > 0 ? averageRatingNum.toFixed(2) : 'N/A'}
              <span className="text-sm text-muted"> / 5.0</span>
            </div>
            <div className="analytics-rating-stars mt-1">
              {[1, 2, 3, 4, 5].map((star) => (
                <Star
                  key={star}
                  size={14}
                  className={`inline mr-0.5 ${
                    averageRatingNum >= star ? 'text-amber fill-current' : 'text-muted'
                  }`}
                  style={{ color: averageRatingNum >= star ? 'var(--accent-warning)' : 'var(--text-muted)' }}
                />
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="view-body-grid">
        {/* Popular Destinations Chart Section */}
        <div className="chart-section glass-panel">
          <div className="chart-header-row mb-4">
            <Compass size={20} className="text-secondary" />
            <h2 className="section-title">Top Trip Destinations</h2>
          </div>
          <p className="section-desc mb-6">Most frequent destinations submitted for cost breakdown narrations.</p>

          {!stats?.topInputs || stats.topInputs.length === 0 ? (
            <div className="empty-chart-state py-10 text-center">
              <Compass className="text-muted mx-auto float-effect" size={36} />
              <p className="text-secondary mt-2">No destination statistics available yet.</p>
            </div>
          ) : (
            <div className="chart-container">
              {stats.topInputs.map(([destName, count], idx) => {
                const maxCount = stats.topInputs[0]?.[1] || 1;
                const barWidth = `${(count / maxCount) * 100}%`;
                return (
                  <div 
                    key={destName} 
                    className="chart-bar-row animated-slide-in"
                    style={{ animationDelay: `${idx * 0.1}s` }}
                  >
                    <span className="chart-bar-label" title={destName}>{destName}</span>
                    <div className="chart-bar-outer">
                      <div 
                        className="chart-bar-inner" 
                        style={{ 
                          width: barWidth,
                          background: `linear-gradient(90deg, var(--accent-primary), var(--accent-secondary))`
                        }}
                      ></div>
                    </div>
                    <span className="chart-bar-value">{count}</span>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Quality Rating Circular Gauge */}
        <div className="gauge-section glass-panel flex flex-col items-center justify-center">
          <div className="chart-header-row mb-4">
            <Award size={20} className="text-accent" />
            <h2 className="section-title">Quality Performance</h2>
          </div>
          <p className="section-desc mb-6 text-center">Summary evaluation of customer satisfaction with AI narration.</p>

          <div className="gauge-outer-circle">
            <svg className="gauge-svg" width="160" height="160" viewBox="0 0 160 160">
              <circle 
                className="gauge-circle-bg" 
                cx="80" 
                cy="80" 
                r="70" 
                fill="none" 
                strokeWidth="10"
              />
              <circle 
                className="gauge-circle-fill" 
                cx="80" 
                cy="80" 
                r="70" 
                fill="none" 
                strokeWidth="10"
                strokeDasharray={2 * Math.PI * 70}
                strokeDashoffset={2 * Math.PI * 70 * (1 - ratingPercentage / 100)}
                transform="rotate(-90 80 80)"
              />
            </svg>
            <div className="gauge-text-overlay">
              <span className="gauge-value">{averageRatingNum > 0 ? `${(ratingPercentage).toFixed(0)}%` : '0%'}</span>
              <span className="gauge-label">Score</span>
            </div>
          </div>

          <p className="gauge-summary-text mt-6 text-center text-secondary">
            {averageRatingNum >= 4.5 ? (
              <strong>Excellent Quality: The AI is delivering outstanding customer communication.</strong>
            ) : averageRatingNum >= 3.5 ? (
              <strong>Good Performance: The explanations are clear and meet quality guidelines.</strong>
            ) : averageRatingNum > 0 ? (
              <strong>Action Needed: Prompt tuning recommended to address quality gaps.</strong>
            ) : (
              'Waiting for customer rating submissions.'
            )}
          </p>
        </div>
      </div>
    </div>
  );
};

export default Analytics;
