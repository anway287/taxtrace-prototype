import { useRole } from '../context/RoleContext';
import { useNavigate } from 'react-router-dom';

export default function TopBar({ breadcrumbs = [] }) {
  const { user, isCPA, logout } = useRole();
  const navigate = useNavigate();

  return (
    <div className="topbar">
      <button
        className="topbar-logo"
        style={{ background: 'none', border: 'none', cursor: 'pointer' }}
        onClick={() => navigate(isCPA ? '/dashboard' : '/client')}
      >
        TaxTrace <span>/ Meridian Tax Partners</span>
      </button>

      {breadcrumbs.length > 0 && (
        <div className="topbar-breadcrumb">
          {breadcrumbs.map((crumb, i) => (
            <span key={i} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              {i > 0 && <span className="sep">/</span>}
              {crumb.href ? (
                <a href="#" onClick={(e) => { e.preventDefault(); navigate(crumb.href); }}>
                  {crumb.label}
                </a>
              ) : (
                <span className="current">{crumb.label}</span>
              )}
            </span>
          ))}
        </div>
      )}

      <div className="topbar-spacer" />

      {user && (
        <button className="role-switcher" onClick={() => { logout(); navigate('/'); }}>
          <div
            className={`avatar ${user.role === 'client' ? 'client' : user.role === 'reviewer' ? 'reviewer' : ''}`}
          >
            {user.initials}
          </div>
          <div>
            <div style={{ fontWeight: 600, fontSize: 13 }}>{user.name}</div>
            <div style={{ fontSize: 11, opacity: 0.55, textTransform: 'capitalize' }}>{user.role} · Switch role</div>
          </div>
        </button>
      )}
    </div>
  );
}
