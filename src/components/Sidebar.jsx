import { useNavigate, useLocation } from 'react-router-dom';
import { useRole } from '../context/RoleContext';

const CPA_NAV = [
  { section: 'Work' },
  { id: 'dashboard', label: 'Dashboard', icon: '◫', href: '/dashboard', badge: 3 },
  { id: 'returns', label: 'All Returns', icon: '📋', href: '/returns' },
  { id: 'messages', label: 'Messages', icon: '💬', href: '/messages', badge: 2 },
  { section: 'Firm' },
  { id: 'clients', label: 'Clients', icon: '👥', href: '/clients' },
  { id: 'reports', label: 'Reports', icon: '📊', href: '/reports' },
  { section: 'You' },
  { id: 'settings', label: 'Settings', icon: '⚙', href: '/settings' },
];

const CLIENT_NAV = [
  { section: 'My Tax Return' },
  { id: 'home', label: 'Overview', icon: '🏠', href: '/client' },
  { id: 'documents', label: 'My Documents', icon: '📄', href: '/client/documents' },
  { id: 'messages', label: 'Messages', icon: '💬', href: '/client/messages', badge: 1 },
  { id: 'history', label: 'Tax History', icon: '🗓', href: '/client/history' },
];

export default function Sidebar() {
  const { isCPA } = useRole();
  const navigate = useNavigate();
  const location = useLocation();
  const nav = isCPA ? CPA_NAV : CLIENT_NAV;

  return (
    <div className="sidebar">
      {nav.map((item, i) => {
        if (item.section) {
          return <div key={i} className="sidebar-section">{item.section}</div>;
        }
        const isActive = location.pathname === item.href || location.pathname.startsWith(item.href + '/');
        return (
          <button
            key={item.id}
            className={`sidebar-item ${isActive ? 'active' : ''}`}
            onClick={() => navigate(item.href)}
          >
            <span className="icon">{item.icon}</span>
            {item.label}
            {item.badge && <span className="sidebar-badge">{item.badge}</span>}
          </button>
        );
      })}
    </div>
  );
}
