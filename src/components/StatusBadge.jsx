import { STATUS_CONFIG } from '../data/mock';

export default function StatusBadge({ status }) {
  const cfg = STATUS_CONFIG[status] || { color: '#6b7280', bg: '#f9fafb', label: status };
  return (
    <span
      className="status-badge"
      style={{ color: cfg.color, background: cfg.bg }}
    >
      <span style={{ width: 6, height: 6, borderRadius: '50%', background: cfg.color, display: 'inline-block', flexShrink: 0 }} />
      {cfg.label}
    </span>
  );
}
