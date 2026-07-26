import { useNavigate } from 'react-router-dom';
import { useRole } from '../context/RoleContext';

const ROLES = [
  {
    key: 'taylor',
    icon: '🧾',
    name: 'Taylor Nguyen',
    desc: 'Manages a queue of returns, reviews AI extractions, collaborates with clients.',
    tag: 'CPA / Preparer',
  },
  {
    key: 'sarah',
    icon: '👤',
    name: 'Sarah Chen',
    desc: 'First-time client uploading documents and answering questions about her return.',
    tag: 'Client',
  },
];

export default function RoleSelect() {
  const { login } = useRole();
  const navigate = useNavigate();

  const handleLogin = (roleKey) => {
    login(roleKey);
    if (roleKey === 'taylor') {
      navigate('/dashboard');
    } else {
      navigate('/client');
    }
  };

  return (
    <div className="role-select-page">
      <div style={{ textAlign: 'center' }}>
        <div className="role-select-logo">TaxTrace</div>
        <div className="role-select-title">Choose a view to explore the prototype</div>
      </div>

      <div className="role-cards">
        {ROLES.map((r) => (
          <button key={r.key} className="role-card" onClick={() => handleLogin(r.key)}>
            <div className="role-card-icon">{r.icon}</div>
            <div className="role-card-name">{r.name}</div>
            <div className="role-card-tag">{r.tag}</div>
            <div className="role-card-desc">{r.desc}</div>
          </button>
        ))}
      </div>

      <div style={{ color: 'rgba(255,255,255,0.3)', fontSize: 12, textAlign: 'center', maxWidth: 400 }}>
        All data is hardcoded. AI outputs, documents, and confidence scores are simulated.
        Switch roles anytime from the top bar.
      </div>
    </div>
  );
}
