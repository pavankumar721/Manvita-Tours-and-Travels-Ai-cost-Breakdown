import { FileText, ArrowUpRight, Compass, DollarSign, User } from 'lucide-react';

const Templates = ({ templates, onLoadTemplate }) => {
  return (
    <div className="templates-view animated-fade-in">
      <div className="view-header">
        <h1 className="title-large">Narration Templates</h1>
        <p className="subtitle-large">Select a saved package template configuration to quickly load and generate explanations.</p>
      </div>

      {!templates || templates.length === 0 ? (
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
                className={`template-card glass-panel animated-scale-up ${accentClass}`}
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
                  <span>Destination: <strong>{tpl.destination}</strong></span>
                </div>
                <div className="template-detail-item">
                  <DollarSign size={16} className="text-success" />
                  <span>Cost: <strong>₹{Number(tpl.amount).toLocaleString('en-IN')}</strong></span>
                </div>
              </div>

              <div className="template-card-footer">
                <button 
                  className="btn btn-primary w-100"
                  onClick={() => onLoadTemplate(tpl)}
                >
                  <span>Load into Narrator</span>
                  <ArrowUpRight size={16} />
                </button>
              </div>
            </div>
          );          })}
        </div>
      )}
    </div>
  );
};

export default Templates;
