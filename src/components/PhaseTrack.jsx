export default function PhaseTrack({ phases }) {
  return (
    <div className="phase-track">
      {phases.map((phase) => (
        <div key={phase.id} className={`phase-item ${phase.status}`}>
          <div className="phase-dot">
            {phase.status === 'complete' && '✓'}
            {phase.status === 'in_progress' && <span style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--blue)', display: 'block' }} />}
            {phase.status === 'blocked' && '!'}
          </div>
          <div className="phase-label">
            {phase.label}
            {phase.note && <div className="phase-note">{phase.note}</div>}
          </div>
        </div>
      ))}
    </div>
  );
}
