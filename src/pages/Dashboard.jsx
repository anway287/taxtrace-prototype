import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../components/Layout';
import StatusBadge from '../components/StatusBadge';
import { RETURNS, getDashboardPriority } from '../data/mock';

const FLAG_LABELS = {
  missing_document: 'Missing doc',
  question_unanswered: 'Unanswered question',
  no_documents_yet: 'No docs received',
  signature_3_days_pending: 'Signature pending 3d',
};

const FILTERS = ['All', 'Needs attention', 'Waiting on client', 'In preparation', 'Ready to sign'];

export default function Dashboard() {
  const navigate = useNavigate();
  const [filter, setFilter] = useState('All');
  const [search, setSearch] = useState('');

  const sorted = [...RETURNS].sort((a, b) => getDashboardPriority(a) - getDashboardPriority(b));

  const filtered = sorted.filter((r) => {
    const matchSearch = r.clientName.toLowerCase().includes(search.toLowerCase());
    if (!matchSearch) return false;
    if (filter === 'All') return true;
    if (filter === 'Needs attention') return r.urgencyFlags.length > 0;
    if (filter === 'Waiting on client') return r.status === 'needs_client_action';
    if (filter === 'In preparation') return r.status === 'in_preparation';
    if (filter === 'Ready to sign') return r.status === 'awaiting_signature';
    return true;
  });

  const needsAttention = RETURNS.filter(r => r.urgencyFlags.length > 0).length;
  const awaitingSig = RETURNS.filter(r => r.status === 'awaiting_signature').length;
  const inPrep = RETURNS.filter(r => r.status === 'in_preparation').length;

  return (
    <Layout>
      <div className="page">
        <div className="page-header">
          <div>
            <div className="page-title">My Work Queue</div>
            <div className="page-subtitle">5 active returns · Tax year 2024</div>
          </div>
          <button className="btn btn-primary" onClick={() => navigate('/returns/new')}>
            + New Return
          </button>
        </div>

        {/* Stats */}
        <div className="dash-grid">
          <div className="stat-card">
            <div className="stat-number" style={{ color: needsAttention > 0 ? 'var(--amber)' : undefined }}>
              {needsAttention}
            </div>
            <div className="stat-label">Need attention</div>
            {needsAttention > 0 && <div className="stat-sub">↑ Action required</div>}
          </div>
          <div className="stat-card">
            <div className="stat-number">{awaitingSig}</div>
            <div className="stat-label">Awaiting signature</div>
            <div className="stat-sub" style={{ color: 'var(--green)' }}>Ready to close</div>
          </div>
          <div className="stat-card">
            <div className="stat-number">{inPrep}</div>
            <div className="stat-label">In preparation</div>
          </div>
        </div>

        {/* Filter + search */}
        <div className="flex items-center justify-between mb-3 gap-3" style={{ flexWrap: 'wrap' }}>
          <div className="filter-bar">
            {FILTERS.map((f) => (
              <button
                key={f}
                className={`filter-chip ${filter === f ? 'active' : ''}`}
                onClick={() => setFilter(f)}
              >
                {f}
                {f === 'Needs attention' && needsAttention > 0 && (
                  <span style={{ marginLeft: 4, background: filter === f ? 'rgba(255,255,255,0.25)' : 'var(--amber)', color: filter === f ? '#fff' : '#fff', borderRadius: 8, padding: '0 5px', fontSize: 10, fontWeight: 700 }}>
                    {needsAttention}
                  </span>
                )}
              </button>
            ))}
          </div>
          <div className="search-wrap">
            <span className="search-icon-abs">⌕</span>
            <input
              className="input"
              placeholder="Search clients..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        {/* Returns table */}
        <div className="returns-table">
          <div className="return-row-header">
            <span className="col-label">Client</span>
            <span className="col-label">Status</span>
            <span className="col-label">Flags</span>
            <span className="col-label">Progress</span>
            <span className="col-label">Deadline</span>
          </div>

          {filtered.length === 0 && (
            <div className="empty-state">
              <div className="empty-icon">🔍</div>
              <div className="empty-title">No results</div>
              <div className="empty-desc">Try adjusting your filters</div>
            </div>
          )}

          {filtered.map((ret) => (
            <div
              key={ret.id}
              className={`return-row ${ret.urgencyFlags.length > 0 ? 'urgent' : ''}`}
              onClick={() => navigate(`/returns/${ret.id}`)}
            >
              {/* Client */}
              <div>
                <div className="client-name">{ret.clientName}</div>
                <div className="client-type">{ret.type}</div>
              </div>

              {/* Status */}
              <StatusBadge status={ret.status} />

              {/* Flags */}
              <div className="urgency-flags">
                {ret.urgencyFlags.length === 0 ? (
                  <span className="text-xs text-muted">—</span>
                ) : (
                  ret.urgencyFlags.map((flag) => (
                    <span key={flag} className="flag-chip warning">
                      ⚠ {FLAG_LABELS[flag] || flag}
                    </span>
                  ))
                )}
              </div>

              {/* Progress */}
              <div className="progress-mini">
                <div className="progress-mini-bar">
                  <div className="progress-mini-fill" style={{ width: `${ret.completionPct}%` }} />
                </div>
                <span className="progress-pct">{ret.completionPct}%</span>
              </div>

              {/* Deadline */}
              <div>
                <div className="text-sm font-medium">Apr 15</div>
                <div className="text-xs text-muted">{ret.daysUntilDeadline}d left</div>
              </div>
            </div>
          ))}
        </div>

        <div style={{ marginTop: 16, fontSize: 12, color: 'var(--gray-400)', textAlign: 'right' }}>
          {filtered.length} of {RETURNS.length} returns · sorted by urgency
        </div>
      </div>
    </Layout>
  );
}
