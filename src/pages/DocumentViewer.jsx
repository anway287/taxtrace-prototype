import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Layout from '../components/Layout';
import FieldBadge from '../components/FieldBadge';
import ConfidenceBar from '../components/ConfidenceBar';
import { getReturn, getDocument } from '../data/mock';

export default function DocumentViewer() {
  const { returnId, docId } = useParams();
  const navigate = useNavigate();
  const ret = getReturn(returnId);
  const doc = getDocument(returnId, docId);
  const [selectedField, setSelectedField] = useState(doc?.fields[0]?.id || null);

  if (!ret || !doc) {
    return (
      <Layout>
        <div className="page">
          <div className="empty-state">
            <div className="empty-icon">📄</div>
            <div className="empty-title">Document not found</div>
          </div>
        </div>
      </Layout>
    );
  }

  const selectedFieldData = doc.fields.find(f => f.id === selectedField);

  // Map box numbers to field IDs for highlighting
  const boxToFieldMap = {};
  doc.fields.forEach(f => {
    const boxNum = f.region?.replace('Box ', '');
    if (boxNum) boxToFieldMap[boxNum] = f.id;
  });

  return (
    <Layout breadcrumbs={[
      { label: 'Dashboard', href: '/dashboard' },
      { label: ret.clientName, href: `/returns/${returnId}` },
      { label: doc.name },
    ]}>
      <div style={{ padding: '16px 28px' }}>
        <div className="flex items-center gap-3 mb-3">
          <button className="btn btn-ghost btn-sm" onClick={() => navigate(`/returns/${returnId}?tab=documents`)}>
            ← Back to return
          </button>
          <div style={{ flex: 1 }} />
          <div style={{ fontSize: 12, color: 'var(--gray-400)' }}>
            Click any field to see how it maps to the source document
          </div>
        </div>

        <div className="doc-viewer-split">
          {/* Left: Document */}
          <div className="doc-panel">
            <div className="doc-panel-header">
              <div>
                <div className="doc-panel-title">{doc.name}</div>
                <div style={{ fontSize: 11, color: 'var(--gray-400)', marginTop: 2 }}>
                  Page 1 of {doc.pages} · Uploaded {doc.uploadedAt}
                </div>
              </div>
              <ConfidenceBar value={doc.overallConfidence} />
            </div>
            <div className="doc-panel-body">
              {doc.documentContent && (
                <div className="doc-w2">
                  <div className="doc-w2-header">
                    {doc.type === 'W-2' ? 'Form W-2' : doc.type} — Wage and Tax Statement
                  </div>
                  <div className="doc-w2-subtitle">
                    {doc.documentContent.employer && `${doc.documentContent.employer} · EIN: ${doc.documentContent.ein}`}
                  </div>

                  {/* Employee info */}
                  {doc.documentContent.employeeName && (
                    <div style={{
                      background: 'var(--gray-50)',
                      border: '1px solid var(--gray-200)',
                      borderRadius: 4,
                      padding: '8px 10px',
                      marginBottom: 10,
                      fontSize: 12,
                      color: 'var(--gray-600)',
                    }}>
                      <strong>{doc.documentContent.employeeName}</strong> · SSN: {doc.documentContent.employeeSSN}<br />
                      {doc.documentContent.employeeAddress}
                    </div>
                  )}

                  <div className="doc-w2-grid">
                    {doc.documentContent.boxes.map((box) => {
                      const fieldId = boxToFieldMap[box.box];
                      const isHighlighted = fieldId === selectedField;
                      return (
                        <div
                          key={box.box}
                          className={`doc-w2-field ${isHighlighted ? 'highlighted' : ''}`}
                          onClick={() => fieldId && setSelectedField(fieldId)}
                        >
                          <div className="box-num">Box {box.box}</div>
                          <div className="box-label">{box.label}</div>
                          <div className="box-value">{box.value || <span style={{ color: 'var(--gray-300)' }}>—</span>}</div>
                        </div>
                      );
                    })}
                  </div>

                  <div style={{ marginTop: 10, fontSize: 11, color: 'var(--gray-400)', textAlign: 'center' }}>
                    This is a simplified representation of the document. Highlighted boxes correspond to selected fields.
                  </div>
                </div>
              )}

              {/* 1099-INT layout */}
              {!doc.documentContent && (
                <div className="empty-state">
                  <div className="empty-icon">📄</div>
                  <div className="empty-title">Preview not available</div>
                </div>
              )}
            </div>
          </div>

          {/* Right: Fields */}
          <div className="doc-panel">
            <div className="doc-panel-header">
              <div className="doc-panel-title">Extracted fields</div>
              <span style={{ fontSize: 12, color: 'var(--gray-400)' }}>{doc.fields.length} fields</span>
            </div>
            <div className="doc-panel-body">
              {doc.fields.length === 0 ? (
                <div className="empty-state" style={{ padding: 32 }}>
                  <div className="empty-icon">✦</div>
                  <div className="empty-title">No fields extracted yet</div>
                </div>
              ) : (
                <div className="field-list">
                  {doc.fields.map(field => (
                    <div
                      key={field.id}
                      className={`field-row ${field.id === selectedField ? 'selected' : ''}`}
                      onClick={() => setSelectedField(field.id)}
                    >
                      <div className="field-row-top">
                        <div className="field-label">{field.label}</div>
                        <div className="field-value">{field.value}</div>
                      </div>

                      <div className="field-return-line">→ {field.returnLine}</div>

                      <div className="flex items-center gap-2" style={{ flexWrap: 'wrap' }}>
                        <FieldBadge state={field.state} />
                        <span style={{ fontSize: 11, color: 'var(--gray-400)' }}>{field.region}, p.{field.page}</span>
                        <div style={{ marginLeft: 'auto', width: 90 }}>
                          <ConfidenceBar value={field.confidence} />
                        </div>
                      </div>

                      {field.transformNote && (
                        <div className="field-transform">{field.transformNote}</div>
                      )}

                      {field.verifiedBy && (
                        <div className="field-verified-by">✓ Verified by {field.verifiedBy}</div>
                      )}

                      {field.aiNote && (
                        <div className="field-note">⚠ {field.aiNote}</div>
                      )}

                      {field.id === selectedField && (
                        <div style={{ marginTop: 10, display: 'flex', gap: 6 }}>
                          {field.state !== 'preparer_verified' && (
                            <button
                              className="btn btn-primary btn-xs"
                              onClick={(e) => { e.stopPropagation(); alert('Marked as verified'); }}
                            >
                              ✓ Mark verified
                            </button>
                          )}
                          <button
                            className="btn btn-secondary btn-xs"
                            onClick={(e) => { e.stopPropagation(); alert('Edit value — would open inline editor'); }}
                          >
                            Edit value
                          </button>
                          <button
                            className="btn btn-ghost btn-xs"
                            onClick={(e) => { e.stopPropagation(); alert('Flag for review'); }}
                          >
                            Flag
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
