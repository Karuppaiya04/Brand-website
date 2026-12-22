import { ArrowUpRight, Mail, RotateCcw } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useCms } from '../../hooks/useCms'
import type {
  FaqSectionConfig,
  SelectedWorkSectionConfig,
  ServicesSectionConfig,
  TrustedBrandsSectionConfig,
} from '../../types/cms'

export function AdminOverviewPage() {
  const { workspace, enquiries, restoreRevision } = useCms()

  const workSection = workspace.sections.find((s) => s.type === 'portfolio')
  const servicesSection = workspace.sections.find((s) => s.type === 'services')
  const brandsSection = workspace.sections.find((s) => s.type === 'trusted_brands')
  const faqSection = workspace.sections.find((s) => s.type === 'faq')

  const projectCount =
    (workSection?.config as SelectedWorkSectionConfig | undefined)?.content?.projects?.length ?? 0
  const serviceCount =
    (servicesSection?.config as ServicesSectionConfig | undefined)?.content?.services?.length ?? 0
  const brandCount =
    (brandsSection?.config as TrustedBrandsSectionConfig | undefined)?.content?.logos?.length ?? 0
  const faqCount =
    (faqSection?.config as FaqSectionConfig | undefined)?.content?.faqs?.length ?? 0
  const newEnquiries = enquiries.filter((e) => e.status === 'new').length

  return (
    <div>
      <div className="adm-page-head">
        <div>
          <h1>Dashboard Overview</h1>
          <p>
            Manage sections, content collections, visual styling, and incoming Contact enquiries.
          </p>
        </div>
        <Link to="/admin/editor" className="adm-btn is-primary">
          Open Visual Editor <ArrowUpRight size={15} />
        </Link>
      </div>

      <div className="adm-grid-cards">
        <div className="adm-card">
          <p className="adm-card-title">Contact Enquiries</p>
          <p className="adm-card-value" style={{ color: newEnquiries > 0 ? '#f67040' : '#fff' }}>
            {enquiries.length}
          </p>
          <Link to="/admin/enquiries" className="adm-btn is-sm" style={{ width: 'fit-content' }}>
            <Mail size={13} /> {newEnquiries} new unread
          </Link>
        </div>

        <div className="adm-card">
          <p className="adm-card-title">Active Website Sections</p>
          <p className="adm-card-value">
            {workspace.sections.filter((s) => s.isEnabled).length} / {workspace.sections.length}
          </p>
          <Link to="/admin/sections" className="adm-btn is-sm" style={{ width: 'fit-content' }}>
            Manage Sections
          </Link>
        </div>

        <div className="adm-card">
          <p className="adm-card-title">Portfolio Projects</p>
          <p className="adm-card-value">{projectCount}</p>
          <Link to="/admin/portfolio" className="adm-btn is-sm" style={{ width: 'fit-content' }}>
            Manage Portfolio
          </Link>
        </div>

        <div className="adm-card">
          <p className="adm-card-title">Services & Brands</p>
          <p className="adm-card-value">
            {serviceCount} / {brandCount}
          </p>
          <div style={{ display: 'flex', gap: '6px' }}>
            <Link to="/admin/services" className="adm-btn is-sm">Services</Link>
            <Link to="/admin/brands" className="adm-btn is-sm">Logos</Link>
          </div>
        </div>

        <div className="adm-card">
          <p className="adm-card-title">FAQs & Media Assets</p>
          <p className="adm-card-value">
            {faqCount} / {workspace.mediaAssets.length}
          </p>
          <div style={{ display: 'flex', gap: '6px' }}>
            <Link to="/admin/faqs" className="adm-btn is-sm">FAQs</Link>
            <Link to="/admin/media" className="adm-btn is-sm">Media</Link>
          </div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '16px' }}>
        <section className="adm-panel">
          <div className="adm-page-head" style={{ marginBottom: '12px' }}>
            <div>
              <h2 style={{ margin: 0, fontSize: '1.05rem' }}>Recent Contact Enquiries</h2>
              <p>Latest messages submitted via the homepage contact form</p>
            </div>
            <Link to="/admin/enquiries" className="adm-btn is-sm">View all</Link>
          </div>

          {enquiries.length === 0 ? (
            <p style={{ color: '#b5b5c2', fontSize: '0.875rem', margin: 0 }}>
              No enquiries yet. Submit the Contact form on the website to test live delivery here.
            </p>
          ) : (
            <div className="adm-list">
              {enquiries.slice(0, 5).map((item) => (
                <div key={item.id} className="adm-row" style={{ justifyContent: 'space-between' }}>
                  <div style={{ minWidth: 0 }}>
                    <strong style={{ fontSize: '0.875rem', display: 'block' }}>
                      {item.senderName} · <span style={{ color: '#daff55' }}>{item.serviceInterest}</span>
                    </strong>
                    <span style={{ fontSize: '0.78rem', color: '#b5b5c2' }}>
                      {item.senderEmail} — {item.projectOverview.slice(0, 64)}
                    </span>
                  </div>
                  <span className={`adm-badge ${item.status === 'new' ? 'is-coral' : ''}`}>
                    {item.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="adm-panel">
          <div className="adm-page-head" style={{ marginBottom: '12px' }}>
            <div>
              <h2 style={{ margin: 0, fontSize: '1.05rem' }}>Published Snapshots</h2>
              <p>Restore any previous published website configuration</p>
            </div>
          </div>

          <div className="adm-list">
            {workspace.revisions.slice(0, 5).map((rev) => (
              <div key={rev.revisionId} className="adm-row" style={{ justifyContent: 'space-between' }}>
                <div>
                  <strong style={{ fontSize: '0.875rem' }}>Version {rev.version}</strong>
                  <div style={{ fontSize: '0.75rem', color: '#b5b5c2' }}>
                    {rev.note} · {new Date(rev.publishedAt).toLocaleString()}
                  </div>
                </div>
                <button
                  type="button"
                  className="adm-btn is-sm"
                  onClick={() => {
                    if (window.confirm(`Restore published version ${rev.version}?`)) {
                      void restoreRevision(rev.revisionId)
                    }
                  }}
                >
                  <RotateCcw size={13} /> Restore
                </button>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  )
}
