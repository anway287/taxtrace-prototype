import { useNavigate } from 'react-router-dom';
import Layout from '../components/Layout';
import StatusBadge from '../components/StatusBadge';
import { RETURNS } from '../data/mock';

export default function ReturnsList() {
  const navigate = useNavigate();
  return (
    <Layout breadcrumbs={[{ label: 'All Returns' }]}>
      <div className="page">
        <div className="page-header">
          <div>
            <div className="page-title">All Returns</div>
            <div className="page-subtitle">{RETURNS.length} returns · Tax year 2024</div>
          </div>
        </div>
        <div className="returns-table">
          <div className="return-row-header">
            <span className="col-label">Client</span>
            <span className="col-label">Status</span>
            <span className="col-label">Flags</span>
            <span className="col-label">Progress</span>
            <span className="col-label">Deadline</span>
          </div>
          {RETURNS.map(ret => (
            <div key={ret.id} className="return-row" onClick={() => navigate(`/returns/${ret.id}`)}>
              <div>
                <div className="client-name">{ret.clientName}</div>
                <div className="client-type">{ret.type}</div>
              </div>
              <StatusBadge status={ret.status} />
              <div className="urgency-flags">
                {ret.urgencyFlags.length === 0 ? (
                  <span className="text-xs text-muted">—</span>
                ) : (
                  ret.urgencyFlags.map(f => (
                    <span key={f} className="flag-chip warning">⚠ {f.replace(/_/g, ' ')}</span>
                  ))
                )}
              </div>
              <div className="progress-mini">
                <div className="progress-mini-bar">
                  <div className="progress-mini-fill" style={{ width: `${ret.completionPct}%` }} />
                </div>
                <span className="progress-pct">{ret.completionPct}%</span>
              </div>
              <div className="text-sm">Apr 15</div>
            </div>
          ))}
        </div>
      </div>
    </Layout>
  );
}
