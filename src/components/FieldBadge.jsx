import { FIELD_STATE_CONFIG } from '../data/mock';

export default function FieldBadge({ state }) {
  const cfg = FIELD_STATE_CONFIG[state] || FIELD_STATE_CONFIG.editable;
  return (
    <span
      className="field-badge"
      style={{ color: cfg.color, background: cfg.bg }}
    >
      <span>{cfg.icon}</span>
      {cfg.label}
    </span>
  );
}
