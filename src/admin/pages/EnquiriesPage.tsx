import { Mail, RefreshCw, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { useCms } from '../../hooks/useCms'
import type { EnquiryStatus } from '../../types/cms'

const STATUS_OPTIONS: EnquiryStatus[] = ['new', 'reviewed', 'replied', 'archived']

export function EnquiriesPage() {
  const { enquiries, refreshEnquiries, updateEnquiry, deleteEnquiry } = useCms()
  const [filter, setFilter] = useState<EnquiryStatus | 'all'>('all')
  const [noteDrafts, setNoteDrafts] = useState<Record<string, string>>({})

  const filtered = enquiries.filter((item) =>
    filter === 'all' ? true : item.status === filter,
  )

  return (
    <div>
      <div className="adm-page-head">
        <div>
          <h1>Contact Enquiries Inbox</h1>
          <p>
            Every message submitted through the homepage Contact form arrives right here.
          </p>
        </div>

        <button
          type="button"
          className="adm-btn"
          onClick={() => void refreshEnquiries()}
        >
          <RefreshCw size={14} /> Refresh
        </button>
      </div>

      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '16px' }}>
        {(['all', ...STATUS_OPTIONS] as const).map((status) => (
          <button
            key={status}
            type="button"
            className={`adm-tab-btn${filter === status ? ' is-active' : ''}`}
            onClick={() => setFilter(status)}
          >
            {status.toUpperCase()} (
            {status === 'all'
              ? enquiries.length
              : enquiries.filter((e) => e.status === status).length}
            )
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="adm-panel">
          <p style={{ margin: 0, color: '#b5b5c2' }}>
            No enquiries match this filter yet.
          </p>
        </div>
      ) : (
        <div className="adm-list" style={{ gap: '12px' }}>
          {filtered.map((item) => (
            <article key={item.id} className="adm-panel">
              <div
                style={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  justifyContent: 'space-between',
                  gap: '12px',
                  flexWrap: 'wrap',
                  marginBottom: '10px',
                }}
              >
                <div>
                  <h2 style={{ margin: 0, fontSize: '1.0625rem' }}>
                    {item.senderName}
                    <span
                      className="adm-badge"
                      style={{ marginLeft: '10px', verticalAlign: 'middle' }}
                    >
                      {item.serviceInterest || 'General'}
                    </span>
                  </h2>
                  <p style={{ margin: '4px 0 0', fontSize: '0.84rem', color: '#b5b5c2' }}>
                    <a
                      href={`mailto:${item.senderEmail}`}
                      style={{ color: '#daff55', textDecoration: 'none' }}
                    >
                      {item.senderEmail}
                    </a>{' '}
                    · {new Date(item.createdAt).toLocaleString()}
                  </p>
                </div>

                <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
                  <select
                    aria-label="Enquiry status"
                    className="adm-select"
                    style={{ width: '136px', minHeight: '32px' }}
                    value={item.status}
                    onChange={(e) =>
                      void updateEnquiry(item.id, { status: e.target.value as EnquiryStatus })
                    }
                  >
                    {STATUS_OPTIONS.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>

                  <a
                    href={`mailto:${item.senderEmail}?subject=${encodeURIComponent(`Re: ${item.serviceInterest} enquiry`)}`}
                    className="adm-btn is-sm is-primary"
                  >
                    <Mail size={13} /> Reply
                  </a>

                  <button
                    type="button"
                    className="adm-btn is-sm is-icon is-danger"
                    aria-label="Delete enquiry"
                    onClick={() => {
                      if (window.confirm(`Delete enquiry from ${item.senderName}?`)) {
                        void deleteEnquiry(item.id)
                      }
                    }}
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>

              <div
                style={{
                  padding: '12px 14px',
                  borderRadius: '10px',
                  background: '#08080c',
                  border: '1px solid rgba(255,255,255,0.08)',
                  whiteSpace: 'pre-wrap',
                  fontSize: '0.9rem',
                  lineHeight: 1.55,
                }}
              >
                {item.projectOverview}
              </div>

              <div style={{ display: 'flex', gap: '8px', marginTop: '10px' }}>
                <input
                  type="text"
                  className="adm-input"
                  placeholder="Internal studio notes..."
                  value={noteDrafts[item.id] ?? item.adminNotes ?? ''}
                  onChange={(e) =>
                    setNoteDrafts((prev) => ({ ...prev, [item.id]: e.target.value }))
                  }
                />
                <button
                  type="button"
                  className="adm-btn is-sm"
                  onClick={() =>
                    void updateEnquiry(item.id, {
                      adminNotes: noteDrafts[item.id] ?? item.adminNotes ?? '',
                    })
                  }
                >
                  Save Note
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  )
}
