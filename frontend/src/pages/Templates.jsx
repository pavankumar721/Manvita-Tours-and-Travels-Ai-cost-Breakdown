import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { FileText, ArrowUpRight, Compass, DollarSign, User, RefreshCw } from 'lucide-react';
import { api } from '../api';

const Templates = () => {
  const navigate = useNavigate();
  const [templates, setTemplates] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchTemplates = useCallback(async () => {
    try {
      setLoading(true);
      const data = await api.getTemplates();
      if (Array.isArray(data)) {
        setTemplates(data);
      }
    } catch (err) {
      console.error('Error fetching templates:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchTemplates();
    }, 0);
    return () => clearTimeout(timer);
  }, [fetchTemplates]);

  const handleLoadTemplate = (tpl) => {
    navigate('/', { state: { template: tpl } });
  };



  return (
    <div className="templates-view animated-fade-in">
      <div className="view-header">
        <h1 className="title-large">Narration Templates</h1>
        <p className="subtitle-large">Select a saved package template configuration to quickly load and generate explanations.</p>
      </div>

      {loading ? (
        <div className="glass-panel loading-state animated-scale-up" style={{ margin: '100px auto', maxWidth: '500px' }}>
          <RefreshCw className="animate-spin text-accent" size={36} />
          <p className="mt-2 text-secondary">Loading templates...</p>
        </div>
      ) : !templates || templates.length === 0 ? (
        <div className="glass-panel empty-state animated-scale-up">
          <FileText className="empty-state-icon text-muted float-effect" size={48} />
          <h3>No Templates Found</h3>
          <p className="text-secondary mt-2">Create templates directly from the AI Narrator page by saving your input forms.</p>
        </div>
      ) : (
        <div className="templates-grid animated-fade-in">
          {templates.map((tpl, idx) => {
            const cardColors = ['gold', 'teal', 'purple', 'emerald', 'rose', 'blue'];
            const accentClass = `card-accent-${cardColors[idx % cardColors.length]}`;
            return (
              <div 
                key={tpl.id} 
                className={`template-card glass-panel glass-panel-3d glow-effect-3d animated-scale-up ${accentClass}`}
                style={{ animationDelay: `${idx * 0.05}s` }}
              >
                <div className="template-card-header">
                  <h3 className="template-name">{tpl.name}</h3>
                  <span className="template-badge">Saved Configuration</span>
                </div>
              
              <div className="template-card-body">
                <div className="template-detail-item">
                  <User size={16} className="text-accent" />
                  <span>Customer: <strong>{tpl.customer}</strong></span>
                </div>
                <div className="template-detail-item">
                  <Compass size={16} className="text-secondary" />
                  <span>{(tpl.from_city && tpl.to_city) ? 'Route: ' : 'Destination: '}<strong>{(tpl.from_city && tpl.to_city) ? `${tpl.from_city} to ${tpl.to_city}` : tpl.destination}</strong></span>
                </div>
                <div className="template-detail-item">
                  <DollarSign size={16} className="text-success" />
                  <span>Cost: <strong>₹{Number(tpl.amount).toLocaleString('en-IN')}</strong></span>
                </div>
              </div>

              <div className="template-card-footer" style={{ display: 'flex', gap: '8px', position: 'relative', zIndex: 1 }}>
                <button 
                  className="btn btn-primary btn-3d"
                  style={{ flex: 1 }}
                  onClick={() => handleLoadTemplate(tpl)}
                >
                  <span>Load into Narrator</span>
                  <ArrowUpRight size={16} />
                </button>

              </div>
            </div>
          );
        })}
      </div>
      )}
    </div>
  );
};

export default Templates;
