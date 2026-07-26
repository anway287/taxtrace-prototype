import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../components/Layout';
import PhaseTrack from '../components/PhaseTrack';
import { RETURNS, USERS } from '../data/mock';

// Sarah Chen's return
const clientReturn = RETURNS.find(r => r.clientId === 'u2');
const user = USERS.sarah;

export default function ClientHome() {
  const navigate = useNavigate();
  const [uploadedDocs, setUploadedDocs] = useState([]);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [uploadingDoc, setUploadingDoc] = useState(null);

  const pendingDocs = clientReturn.documents.filter(d => d.status === 'needs_upload');
  const readyDocs = clientReturn.documents.filter(d => d.status === 'extracted');

  // Next action logic: first pending doc is the primary CTA
  const nextAction = pendingDocs.length > 0
    ? { type: 'upload', doc: pendingDocs[0] }
    : { type: 'wait' };

  const handleFakeUpload = (docId) => {
    setUploadedDocs(prev => [...prev, docId]);
    setShowUploadModal(false);
    setUploadingDoc(null);
  };

  return (
    <Layout>
      <div className="page">
        {/* Welcome */}
        <div style={{ marginBottom: 20 }}>
          <div style={{ fontSize: 18, fontWeight: 600, color: 'var(--gray-900)' }}>
            Hi, {user.name.split(' ')[0]} 👋
          </div>
          <div style={{ fontSize: 13, color: 'var(--gray-500)', marginTop: 3 }}>
            Here's where things stand on your 2024 tax return.
          </div>
        </div>

        {/* Primary CTA banner */}
        {nextAction.type === 'upload' && !uploadedDocs.includes(nextAction.doc.id) ? (
          <div className="next-action-banner">
            <div className="next-action-icon">📤</div>
            <div>
              <div className="next-action-label">Next step</div>
              <div className="next-action-title">Upload your {nextAction.doc.name}</div>
              <div className="next-action-desc">
                Your tax preparer is waiting on this to continue. It usually takes under a minute.
              </div>
            </div>
            <div className="next-action-cta">
              <button
                className="btn btn-primary"
                style={{ background: 'rgba(255,255,255,0.15)', borderColor: 'rgba(255,255,255,0.3)', color: '#fff' }}
                onClick={() => { setUploadingDoc(nextAction.doc); setShowUploadModal(true); }}
              >
                Upload document →
              </button>
            </div>
          </div>
        ) : (
          <div className="next-action-banner">
            <div className="next-action-icon">⏳</div>
            <div>
              <div className="next-action-label">Current status</div>
              <div className="next-action-title">Your preparer is working on your return</div>
              <div className="next-action-desc">
                Nothing to do right now. You'll get a message when we need something or when it's ready to review.
              </div>
            </div>
          </div>
        )}

        {/* Progress */}
        <div className="card mb-4">
          <div className="card-header">
            <span className="card-title">Return progress</span>
            <span style={{ fontSize: 12, color: 'var(--gray-400)' }}>
              {clientReturn.completionPct}% complete
            </span>
          </div>
          <div className="card-body">
            <PhaseTrack phases={clientReturn.phases} />
            <div style={{ marginTop: 12, fontSize: 12, color: 'var(--gray-500)' }}>
              {clientReturn.estimatedRefund ? (
                <span>Estimated refund: <strong style={{ color: 'var(--green)' }}>${clientReturn.estimatedRefund.toLocaleString()}</strong> — this will be confirmed once your return is complete.</span>
              ) : (
                <span>Estimated refund will appear once all documents are processed.</span>
              )}
            </div>
          </div>
        </div>

        <div className="two-col">
          {/* Documents */}
          <div className="card">
            <div className="card-header">
              <span className="card-title">Documents</span>
              {pendingDocs.length > 0 && (
                <span className="flag-chip warning">{pendingDocs.length} needed</span>
              )}
            </div>
            <div className="card-body" style={{ padding: 0 }}>
              {readyDocs.map(doc => (
                <div key={doc.id} className="doc-item">
                  <div className="doc-icon uploaded">✓</div>
                  <div className="doc-info">
                    <div className="doc-name">{doc.name}</div>
                    <div className="doc-status-text">Received · {doc.uploadedAt}</div>
                  </div>
                </div>
              ))}
              {pendingDocs.map(doc => (
                <div key={doc.id} className="doc-item">
                  <div className={`doc-icon ${uploadedDocs.includes(doc.id) ? 'uploaded' : 'needed'}`}>
                    {uploadedDocs.includes(doc.id) ? '✓' : '📤'}
                  </div>
                  <div className="doc-info">
                    <div className="doc-name">{doc.name}</div>
                    <div className="doc-status-text">
                      {uploadedDocs.includes(doc.id) ? 'Uploaded — being processed' : `Requested ${doc.requestedAt}`}
                    </div>
                    {doc.requestNote && !uploadedDocs.includes(doc.id) && (
                      <div style={{ fontSize: 12, color: 'var(--gray-400)', marginTop: 2 }}>
                        {doc.requestNote}
                      </div>
                    )}
                  </div>
                  {!uploadedDocs.includes(doc.id) && (
                    <button
                      className="btn btn-primary btn-sm"
                      onClick={() => { setUploadingDoc(doc); setShowUploadModal(true); }}
                    >
                      Upload
                    </button>
                  )}
                </div>
              ))}
              {clientReturn.documents.filter(d => d.status === 'optional').map(doc => (
                <div key={doc.id} className="doc-item">
                  <div className="doc-icon">📄</div>
                  <div className="doc-info">
                    <div className="doc-name">{doc.name}</div>
                    <div className="doc-status-text">Optional — upload if you have it</div>
                  </div>
                  <button className="btn btn-secondary btn-sm" onClick={() => { setUploadingDoc(doc); setShowUploadModal(true); }}>
                    Upload
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Messages */}
          <div className="card">
            <div className="card-header">
              <span className="card-title">Messages</span>
              <button className="btn btn-ghost btn-xs" onClick={() => navigate('/client/messages')}>
                View all
              </button>
            </div>
            <div className="card-body" style={{ padding: 0 }}>
              {clientReturn.messages
                .filter(m => !m.isInternal)
                .slice(0, 3)
                .map(msg => (
                <div key={msg.id} style={{ padding: '12px 16px', borderBottom: '1px solid var(--gray-100)' }}>
                  <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
                    <div className="avatar">{msg.authorInitials}</div>
                    <div>
                      <div style={{ fontSize: 12, color: 'var(--gray-400)', marginBottom: 2 }}>
                        <strong style={{ color: 'var(--gray-600)' }}>{msg.author}</strong> · {msg.sentAt}
                      </div>
                      <div style={{ fontSize: 13.5, color: 'var(--gray-700)', lineHeight: 1.5 }}>{msg.text}</div>
                    </div>
                  </div>
                </div>
              ))}
              {clientReturn.messages.filter(m => !m.isInternal).length === 0 && (
                <div className="empty-state" style={{ padding: 24 }}>
                  <div className="empty-title">No messages yet</div>
                  <div className="empty-desc">Your preparer will reach out if they need anything.</div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Upload modal */}
      {showUploadModal && uploadingDoc && (
        <div style={{
          position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          zIndex: 200,
        }}>
          <div className="card" style={{ width: 420, padding: 24 }}>
            <div style={{ fontSize: 16, fontWeight: 600, marginBottom: 6 }}>
              Upload {uploadingDoc.name}
            </div>
            <div style={{ fontSize: 13, color: 'var(--gray-500)', marginBottom: 20 }}>
              {uploadingDoc.requestNote || 'Accepted formats: PDF, JPG, PNG'}
            </div>

            <div style={{
              border: '2px dashed var(--gray-200)',
              borderRadius: 8,
              padding: 32,
              textAlign: 'center',
              marginBottom: 16,
              cursor: 'pointer',
              background: 'var(--gray-50)',
            }}
              onClick={() => handleFakeUpload(uploadingDoc.id)}
            >
              <div style={{ fontSize: 28, marginBottom: 8 }}>📤</div>
              <div style={{ fontWeight: 500, color: 'var(--gray-700)', marginBottom: 4 }}>
                Click to select a file
              </div>
              <div style={{ fontSize: 12, color: 'var(--gray-400)' }}>
                or drag and drop — PDF, JPG, PNG up to 25MB
              </div>
            </div>

            <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
              <button className="btn btn-secondary" onClick={() => setShowUploadModal(false)}>
                Cancel
              </button>
              <button className="btn btn-primary" onClick={() => handleFakeUpload(uploadingDoc.id)}>
                Simulate upload ✓
              </button>
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
}
