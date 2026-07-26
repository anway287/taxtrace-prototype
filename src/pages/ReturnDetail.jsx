import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Layout from '../components/Layout';
import StatusBadge from '../components/StatusBadge';
import PhaseTrack from '../components/PhaseTrack';
import FieldBadge from '../components/FieldBadge';
import ConfidenceBar from '../components/ConfidenceBar';
import { getReturn } from '../data/mock';

const DOC_STATUS_CONFIG = {
  extracted: { label: 'Extracted', color: 'var(--green)', bg: 'var(--green-light)', icon: '✓' },
  needs_upload: { label: 'Needed', color: 'var(--amber)', bg: 'var(--amber-light)', icon: '↑' },
  optional: { label: 'Optional', color: 'var(--gray-400)', bg: 'var(--gray-100)', icon: '○' },
  preparer_in_progress: { label: 'In progress', color: 'var(--blue)', bg: 'var(--blue-light)', icon: '…' },
};

const AI_TYPE_META = {
  potential_deduction: { icon: '💰', cls: 'deduction', label: 'Possible deduction' },
  inconsistency: { icon: '⚠', cls: 'inconsistency', label: 'Inconsistency' },
  filing_requirement: { icon: 'ℹ', cls: 'requirement', label: 'Filing note' },
};

export default function ReturnDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const ret = getReturn(id);
  const [activeTab, setActiveTab] = useState('overview');
  const [composeText, setComposeText] = useState('');
  const [isInternal, setIsInternal] = useState(false);
  const [messages, setMessages] = useState(ret?.messages || []);
  const [aiRecs, setAiRecs] = useState(ret?.aiRecommendations || []);
  const [sent, setSent] = useState(false);

  if (!ret) {
    return (
      <Layout>
        <div className="page">
          <div className="empty-state">
            <div className="empty-icon">📋</div>
            <div className="empty-title">Return not found</div>
          </div>
        </div>
      </Layout>
    );
  }

  const openAiCount = aiRecs.filter(r => r.status === 'open').length;
  const pendingDocs = ret.documents.filter(d => d.status === 'needs_upload').length;
  const openMessages = messages.filter(m => m.ownsNextAction).length;

  const handleSend = () => {
    if (!composeText.trim()) return;
    const newMsg = {
      id: `m_new_${Date.now()}`,
      threadId: 't_new',
      threadTitle: 'New message',
      author: 'Taylor Nguyen',
      authorRole: 'preparer',
      authorInitials: 'TN',
      isInternal,
      text: composeText.trim(),
      sentAt: 'Just now',
      ownsNextAction: !isInternal,
    };
    setMessages(prev => [...prev, newMsg]);
    setComposeText('');
    setSent(true);
    setTimeout(() => setSent(false), 2000);
  };

  const dismissAi = (id, note) => {
    setAiRecs(prev => prev.map(r => r.id === id ? { ...r, status: 'dismissed', dismissedBy: 'Taylor Nguyen', dismissedNote: note || 'Dismissed' } : r));
  };

  const acceptAi = (id) => {
    setAiRecs(prev => prev.map(r => r.id === id ? { ...r, status: 'noted' } : r));
  };

  const tabs = [
    { id: 'overview', label: 'Overview' },
    { id: 'documents', label: 'Documents', badge: pendingDocs > 0 ? pendingDocs : null, badgeType: 'amber' },
    { id: 'activity', label: 'Messages', badge: openMessages > 0 ? openMessages : null },
    { id: 'ai', label: 'AI Review', badge: openAiCount > 0 ? openAiCount : null, badgeType: openAiCount > 0 ? 'amber' : null },
  ];

  return (
    <Layout breadcrumbs={[
      { label: 'Dashboard', href: '/dashboard' },
      { label: ret.clientName }
    ]}>
      <div className="page">
        {/* Header */}
        <div className="page-header">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <button className="btn btn-ghost btn-sm" onClick={() => navigate('/dashboard')}>
                ← Back
              </button>
              <StatusBadge status={ret.status} />
              {ret.isFirstTimeClient && (
                <span className="flag-chip info">★ New client</span>
              )}
            </div>
            <div className="page-title">{ret.clientName}</div>
            <div className="page-subtitle">{ret.type} · Tax year {ret.taxYear} · Preparer: {ret.preparer}</div>
          </div>
          <div className="flex gap-2">
            <button className="btn btn-secondary btn-sm">Send reminder</button>
            <button className="btn btn-primary btn-sm">Mark ready for review →</button>
          </div>
        </div>

        {/* Phase track */}
        <div className="card mb-4">
          <div className="card-body">
            <div className="flex items-center justify-between mb-3">
              <span className="section-label" style={{ margin: 0 }}>Return progress</span>
              {ret.estimatedRefund && (
                <span style={{ fontSize: 13, color: 'var(--green)', fontWeight: 600 }}>
                  Est. refund: ${ret.estimatedRefund.toLocaleString()}
                </span>
              )}
              {ret.estimatedOwed && (
                <span style={{ fontSize: 13, color: 'var(--red)', fontWeight: 600 }}>
                  Est. balance due: ${ret.estimatedOwed.toLocaleString()}
                </span>
              )}
            </div>
            <PhaseTrack phases={ret.phases} />
          </div>
        </div>

        {/* Tabs */}
        <div className="tab-bar">
          {tabs.map(tab => (
            <button
              key={tab.id}
              className={`tab-item ${activeTab === tab.id ? 'active' : ''}`}
              onClick={() => setActiveTab(tab.id)}
            >
              {tab.label}
              {tab.badge != null && (
                <span className={`tab-badge ${tab.badgeType || ''}`}>{tab.badge}</span>
              )}
            </button>
          ))}
        </div>

        {/* Overview */}
        {activeTab === 'overview' && (
          <div>
            <div className="two-col">
              <div className="card">
                <div className="card-header"><span className="card-title">Open items</span></div>
                <div className="card-body" style={{ padding: 0 }}>
                  {pendingDocs === 0 && openAiCount === 0 ? (
                    <div className="empty-state" style={{ padding: 24 }}>
                      <div className="empty-title">No open items</div>
                    </div>
                  ) : (
                    <>
                      {pendingDocs > 0 && (
                        <div className="doc-item" style={{ cursor: 'pointer' }} onClick={() => setActiveTab('documents')}>
                          <div className="doc-icon needed">📄</div>
                          <div className="doc-info">
                            <div className="doc-name">{pendingDocs} document{pendingDocs > 1 ? 's' : ''} needed</div>
                            <div className="doc-status-text">Waiting on client upload</div>
                          </div>
                          <span className="flag-chip warning">Action needed</span>
                        </div>
                      )}
                      {openAiCount > 0 && (
                        <div className="doc-item" style={{ cursor: 'pointer' }} onClick={() => setActiveTab('ai')}>
                          <div className="doc-icon" style={{ background: 'var(--blue-light)' }}>✦</div>
                          <div className="doc-info">
                            <div className="doc-name">{openAiCount} AI suggestion{openAiCount > 1 ? 's' : ''} to review</div>
                            <div className="doc-status-text">Review and act or dismiss</div>
                          </div>
                          <span className="flag-chip info">Review</span>
                        </div>
                      )}
                    </>
                  )}
                </div>
              </div>

              <div className="card">
                <div className="card-header"><span className="card-title">Return details</span></div>
                <div className="card-body">
                  {[
                    ['Filing type', ret.type],
                    ['Tax year', ret.taxYear],
                    ['Preparer', ret.preparer],
                    ['Reviewer', ret.reviewer || '—'],
                    ['Deadline', 'April 15, 2025'],
                    ['Completion', `${ret.completionPct}%`],
                  ].map(([label, val]) => (
                    <div key={label} className="flex justify-between" style={{ padding: '6px 0', borderBottom: '1px solid var(--gray-100)' }}>
                      <span className="text-sm text-muted">{label}</span>
                      <span className="text-sm font-medium">{val}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Documents */}
        {activeTab === 'documents' && (
          <div>
            <div className="info-box mb-3">
              <span>ℹ</span>
              <span>Click any extracted document to see how each field maps back to the source. Fields marked <strong>Needs review</strong> have lower AI confidence and should be verified manually.</span>
            </div>
            <div className="card">
              <div className="card-body" style={{ padding: 0 }}>
                {ret.documents.map((doc) => {
                  const cfg = DOC_STATUS_CONFIG[doc.status] || {};
                  return (
                    <div key={doc.id} className="doc-item" style={{ cursor: doc.status === 'extracted' ? 'pointer' : 'default' }}
                      onClick={() => doc.status === 'extracted' && navigate(`/returns/${ret.id}/document/${doc.id}`)}>
                      <div className={`doc-icon ${doc.status === 'extracted' || doc.status === 'preparer_in_progress' ? 'uploaded' : 'needed'}`}>
                        {doc.status === 'extracted' ? '📄' : doc.status === 'needs_upload' ? '📤' : '📝'}
                      </div>
                      <div className="doc-info">
                        <div className="doc-name">{doc.name}</div>
                        <div className="doc-status-text">
                          {doc.status === 'extracted' && `Extracted · ${doc.pages}p · uploaded ${doc.uploadedAt}`}
                          {doc.status === 'needs_upload' && `Requested ${doc.requestedAt}`}
                          {doc.status === 'optional' && 'Optional — upload if applicable'}
                          {doc.status === 'preparer_in_progress' && 'Preparer working on this'}
                        </div>
                        {doc.requestNote && (
                          <div style={{ fontSize: 12, color: 'var(--gray-500)', marginTop: 4 }}>{doc.requestNote}</div>
                        )}
                      </div>
                      {doc.overallConfidence && (
                        <div style={{ width: 100 }}>
                          <div style={{ fontSize: 10, color: 'var(--gray-400)', marginBottom: 3 }}>Overall confidence</div>
                          <ConfidenceBar value={doc.overallConfidence} />
                        </div>
                      )}
                      <span
                        className="field-badge"
                        style={{ color: cfg.color, background: cfg.bg }}
                      >
                        {cfg.icon} {cfg.label}
                      </span>
                      {doc.status === 'extracted' && (
                        <span style={{ fontSize: 12, color: 'var(--blue)' }}>View →</span>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* Messages */}
        {activeTab === 'activity' && (
          <div>
            <div className="flex justify-between items-center mb-3">
              <span className="section-label" style={{ margin: 0 }}>
                Conversation threads
              </span>
              <span className="text-xs text-muted">
                Internal notes are only visible to firm staff
              </span>
            </div>

            {/* Group messages by thread */}
            {(() => {
              const threads = {};
              messages.forEach(m => {
                if (!threads[m.threadId]) threads[m.threadId] = { title: m.threadTitle, linkedDocId: m.linkedDocId, linkedFieldId: m.linkedFieldId, msgs: [] };
                threads[m.threadId].msgs.push(m);
              });
              return Object.entries(threads).map(([tid, thread]) => (
                <div key={tid} className="thread-item">
                  <div className="thread-header">
                    <span style={{ fontWeight: 600, fontSize: 13, color: 'var(--gray-700)', flex: 1 }}>
                      {thread.title}
                    </span>
                    {thread.linkedDocId && (
                      <button
                        className="thread-tag doc"
                        onClick={() => {
                          const doc = ret.documents.find(d => d.id === thread.linkedDocId);
                          if (doc?.status === 'extracted') navigate(`/returns/${ret.id}/document/${thread.linkedDocId}`);
                        }}
                      >
                        📄 {ret.documents.find(d => d.id === thread.linkedDocId)?.name || 'Document'}
                      </button>
                    )}
                    {thread.msgs.some(m => m.isInternal) && thread.msgs.every(m => m.isInternal) && (
                      <span className="thread-tag internal-only">Internal only</span>
                    )}
                  </div>
                  {thread.msgs.map(msg => (
                    <div key={msg.id} className={`msg-bubble ${msg.isInternal ? 'internal' : ''}`}>
                      <div className={`avatar ${msg.authorRole === 'client' ? 'client' : ''}`} style={{ flexShrink: 0 }}>
                        {msg.authorInitials}
                      </div>
                      <div style={{ flex: 1 }}>
                        {msg.isInternal && <div className="internal-tag">🔒 Internal note</div>}
                        <div className="msg-meta">
                          <span className="msg-name">{msg.author}</span>
                          <span>·</span>
                          <span>{msg.sentAt}</span>
                        </div>
                        <div className="msg-text">{msg.text}</div>
                      </div>
                    </div>
                  ))}
                </div>
              ));
            })()}

            {/* Compose */}
            <div className="thread-item">
              <div className="thread-header">
                <span style={{ fontWeight: 600, fontSize: 13, color: 'var(--gray-700)' }}>New message</span>
                {isInternal && <span className="thread-tag internal-only">Internal note</span>}
              </div>
              <div className="compose-area">
                <textarea
                  className="input"
                  style={{ resize: 'vertical', minHeight: 72 }}
                  placeholder={isInternal ? 'Add an internal note (only visible to firm staff)…' : 'Write a message to the client…'}
                  value={composeText}
                  onChange={e => setComposeText(e.target.value)}
                />
                <div className="compose-toolbar">
                  <label className="internal-toggle" onClick={() => setIsInternal(p => !p)}>
                    <div className={`toggle-pill ${isInternal ? 'on' : ''}`} />
                    <span>{isInternal ? 'Internal note' : 'Client-visible'}</span>
                  </label>
                  <button
                    className="btn btn-primary btn-sm"
                    onClick={handleSend}
                    disabled={!composeText.trim()}
                  >
                    {sent ? '✓ Sent' : isInternal ? 'Save note' : 'Send to client'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* AI Review */}
        {activeTab === 'ai' && (
          <div>
            <div className="flex items-center justify-between mb-3">
              <div>
                <div className="section-label" style={{ margin: 0 }}>AI recommendations</div>
                <div className="text-xs text-muted mt-1">
                  Generated from extracted documents and questionnaire responses. Review each one — accept, note, or dismiss.
                </div>
              </div>
            </div>

            {aiRecs.length === 0 && (
              <div className="empty-state">
                <div className="empty-icon">✦</div>
                <div className="empty-title">No recommendations yet</div>
                <div className="empty-desc">They appear once documents are extracted.</div>
              </div>
            )}

            {aiRecs.map(rec => {
              const meta = AI_TYPE_META[rec.type] || { icon: '?', cls: 'requirement', label: rec.type };
              return (
                <div key={rec.id} className={`ai-rec ${rec.status === 'dismissed' ? 'dismissed' : ''}`}>
                  <div className="ai-rec-header">
                    <div className={`ai-type-icon ${meta.cls}`}>{meta.icon}</div>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: 10.5, color: 'var(--gray-400)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 2 }}>
                        {meta.label}
                      </div>
                      <div className="ai-rec-title">{rec.title}</div>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <div style={{ fontSize: 10, color: 'var(--gray-400)', marginBottom: 4 }}>AI confidence</div>
                      <ConfidenceBar value={rec.confidence} />
                    </div>
                  </div>

                  <div className="ai-rec-detail">{rec.detail}</div>

                  <div className="ai-evidence">
                    <div className="ai-evidence-label">Evidence sources</div>
                    {rec.evidenceSources.map((src, i) => (
                      <div key={i} className="ai-evidence-item">{src}</div>
                    ))}
                  </div>

                  {rec.status === 'dismissed' ? (
                    <div className="dismissed-note">
                      Dismissed by {rec.dismissedBy} — {rec.dismissedNote}
                    </div>
                  ) : rec.status === 'noted' ? (
                    <div className="flex items-center gap-2">
                      <span style={{ fontSize: 12, color: 'var(--green)' }}>✓ Noted — will be addressed</span>
                      <button className="btn btn-ghost btn-xs ml-auto" onClick={() => setAiRecs(prev => prev.map(r => r.id === rec.id ? { ...r, status: 'open' } : r))}>
                        Reopen
                      </button>
                    </div>
                  ) : (
                    <div className="ai-action-row">
                      <div className="ai-suggested-action">
                        <strong>Suggested: </strong>{rec.suggestedAction}
                      </div>
                      <div className="flex gap-2">
                        <button className="btn btn-ghost btn-xs" onClick={() => dismissAi(rec.id, 'Not applicable')}>
                          Dismiss
                        </button>
                        <button className="btn btn-secondary btn-xs" onClick={() => acceptAi(rec.id)}>
                          Mark noted
                        </button>
                        <button className="btn btn-primary btn-xs" onClick={() => acceptAi(rec.id)}>
                          Take action
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </Layout>
  );
}
