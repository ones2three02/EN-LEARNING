import React from 'react';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ activeTab, setActiveTab }) => {
  const menuItems = [
    { id: 'dashboard', label: '学习看板', icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="3" width="7" height="9" />
        <rect x="14" y="3" width="7" height="5" />
        <rect x="14" y="12" width="7" height="9" />
        <rect x="3" y="16" width="7" height="5" />
      </svg>
    )},
    { id: 'speaking', label: '口语陪练', icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/>
        <path d="M19 10v1a7 7 0 0 1-14 0v-1"/>
        <line x1="12" y1="19" x2="12" y2="22"/>
      </svg>
    )},
    { id: 'writing', label: '写作实验室', icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 20h9"/>
        <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/>
      </svg>
    )},
    { id: 'reading', label: '学术精读', icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/>
        <path d="M4 4.5A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1-2.5-2.5v-15z"/>
      </svg>
    )},
    { id: 'listening', label: '听写大师', icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M3 18v-6a9 9 0 0 1 18 0v6"/>
        <path d="M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3zM3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3z"/>
      </svg>
    )},
    { id: 'vocab', label: '单词记忆', icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="3" width="18" height="18" rx="2" />
        <line x1="9" y1="9" x2="15" y2="9" />
        <line x1="9" y1="13" x2="15" y2="13" />
        <line x1="9" y1="17" x2="11" y2="17" />
      </svg>
    )},
    { id: 'settings', label: '系统设置', icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="3"/>
        <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>
      </svg>
    )}
  ];

  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <div className="logo-icon"></div>
        <div className="logo-text">
          <span className="brand-title">IELTS</span>
          <span className="brand-subtitle">Alchemist</span>
        </div>
      </div>
      <nav className="sidebar-menu">
        {menuItems.map(item => (
          <button
            key={item.id}
            className={`sidebar-link ${activeTab === item.id ? 'active' : ''}`}
            onClick={() => setActiveTab(item.id)}
          >
            <span className="sidebar-link-icon">{item.icon}</span>
            <span className="sidebar-link-label">{item.label}</span>
          </button>
        ))}
      </nav>
      <div className="sidebar-footer">
        <div className="target-band">雅思目标: 7.5+</div>
        <div className="status-badge">在线特训中</div>
      </div>

      <style>{`
        .sidebar {
          display: none;
          position: fixed;
          left: 0;
          top: 0;
          bottom: 0;
          width: 250px;
          background: rgba(11, 15, 25, 0.85);
          backdrop-filter: blur(25px);
          -webkit-backdrop-filter: blur(25px);
          border-right: 1px solid var(--glass-border);
          padding: 2rem 1.5rem;
          flex-direction: column;
          z-index: 100;
        }

        @media (min-width: 1024px) {
          .sidebar {
            display: flex;
          }
        }

        .sidebar-logo {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          margin-bottom: 3rem;
          padding-left: 0.5rem;
        }

        .logo-icon {
          width: 36px;
          height: 36px;
          border-radius: 10px;
          background: linear-gradient(135deg, var(--color-primary) 0%, var(--color-secondary) 100%);
          position: relative;
          box-shadow: 0 4px 15px var(--color-primary-glow);
        }
        .logo-icon::after {
          content: "";
          position: absolute;
          width: 16px;
          height: 16px;
          background: white;
          clip-path: polygon(50% 0%, 100% 38%, 82% 100%, 18% 100%, 0% 38%);
          top: 10px;
          left: 10px;
        }

        .logo-text {
          display: flex;
          flex-direction: column;
        }

        .brand-title {
          font-size: 1.25rem;
          font-weight: 700;
          color: white;
          letter-spacing: 0.05em;
          line-height: 1.1;
        }

        .brand-subtitle {
          font-size: 0.8rem;
          font-weight: 500;
          color: var(--text-secondary);
          letter-spacing: 0.1em;
          text-transform: uppercase;
        }

        .sidebar-menu {
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
          flex: 1;
        }

        .sidebar-link {
          display: flex;
          align-items: center;
          gap: 1rem;
          padding: 0.85rem 1.2rem;
          border-radius: var(--radius-md);
          color: var(--text-secondary);
          background: transparent;
          border: none;
          cursor: pointer;
          font-family: var(--font-main);
          font-size: 0.95rem;
          font-weight: 500;
          text-align: left;
          transition: all var(--transition-fast);
          width: 100%;
        }

        .sidebar-link:hover {
          color: white;
          background: rgba(255, 255, 255, 0.03);
          transform: translateX(4px);
        }

        .sidebar-link.active {
          color: white;
          background: linear-gradient(90deg, rgba(59, 130, 246, 0.15) 0%, rgba(139, 92, 246, 0.15) 100%);
          border: 1px solid rgba(139, 92, 246, 0.2);
          box-shadow: inset 0 0 10px rgba(59, 130, 246, 0.05);
        }

        .sidebar-link-icon {
          display: flex;
          align-items: center;
          justify-content: center;
          color: inherit;
          transition: color var(--transition-fast);
        }
        .sidebar-link.active .sidebar-link-icon {
          color: var(--color-primary);
        }

        .sidebar-footer {
          border-top: 1px solid var(--glass-border);
          padding-top: 1.5rem;
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
        }

        .target-band {
          font-size: 0.9rem;
          font-weight: 600;
          color: white;
          background: linear-gradient(135deg, var(--color-primary-glow) 0%, var(--color-secondary-glow) 100%);
          border: 1px solid rgba(139, 92, 246, 0.2);
          padding: 0.5rem;
          border-radius: var(--radius-sm);
          text-align: center;
        }

        .status-badge {
          font-size: 0.75rem;
          color: var(--color-accent);
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 0.4rem;
        }
        .status-badge::before {
          content: "";
          width: 6px;
          height: 6px;
          background-color: var(--color-accent);
          border-radius: 50%;
          display: inline-block;
          box-shadow: 0 0 8px var(--color-accent);
          animation: pulse-dot 1.5s infinite;
        }
        @keyframes pulse-dot {
          0% { opacity: 0.4; }
          50% { opacity: 1; }
          100% { opacity: 0.4; }
        }
      `}</style>
    </aside>
  );
};
