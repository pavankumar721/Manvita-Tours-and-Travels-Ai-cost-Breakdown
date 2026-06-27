import { NavLink, Link } from 'react-router-dom';
import { Compass, Sparkles, FileText, History, BarChart3, Moon, Sun, LogOut } from 'lucide-react';

const Sidebar = ({ darkMode, setDarkMode, handleLogout }) => {
  const menuItems = [
    { path: '/', label: 'AI Narrator', icon: Sparkles },
    { path: '/templates', label: 'Templates', icon: FileText },
    { path: '/history', label: 'History Logs', icon: History },
    { path: '/admin', label: 'Admin Panel', icon: BarChart3 },
  ];

  return (
    <aside className="sidebar glass-panel animated-slide-in">
      <Link to="/" className="sidebar-brand" style={{ cursor: 'pointer', textDecoration: 'none' }}>
        <Compass className="brand-icon float-effect" />
        <span className="brand-name">Manivtha</span>
      </Link>
      
      <nav className="sidebar-nav">
        {menuItems.map((item) => {
          const IconComponent = item.icon;
          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
            >
              <IconComponent className="nav-icon" />
              <span className="nav-label">{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      <div className="sidebar-footer" style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
        <button 
          className="theme-toggle-btn"
          onClick={() => setDarkMode(!darkMode)}
          title={darkMode ? "Switch to Light Mode" : "Switch to Dark Mode"}
        >
          {darkMode ? (
            <>
              <Sun className="toggle-icon text-warning" />
              <span>Light Mode</span>
            </>
          ) : (
            <>
              <Moon className="toggle-icon text-accent" />
              <span>Dark Mode</span>
            </>
          )}
        </button>

        <button 
          className="theme-toggle-btn"
          onClick={handleLogout}
          title="Sign Out of Portal"
          style={{ border: '1px solid rgba(239, 68, 68, 0.2)', color: 'var(--text-muted)' }}
          onMouseEnter={(e) => {
            e.currentTarget.style.borderColor = 'var(--accent-error)';
            e.currentTarget.style.color = 'var(--text-primary)';
            e.currentTarget.style.background = 'rgba(239, 68, 68, 0.05)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.borderColor = 'rgba(239, 68, 68, 0.2)';
            e.currentTarget.style.color = 'var(--text-muted)';
            e.currentTarget.style.background = 'transparent';
          }}
        >
          <LogOut className="toggle-icon" style={{ color: 'var(--accent-error)' }} />
          <span>Sign Out</span>
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
