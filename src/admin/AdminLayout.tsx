import {
  Briefcase,
  CheckCircle2,
  Compass,
  ExternalLink,
  HelpCircle,
  Image as ImageIcon,
  Layers,
  LayoutDashboard,
  LayoutTemplate,
  LogOut,
  Mail,
  Menu,
  MessageSquareQuote,
  Palette,
  Search,
  Sparkles,
  UploadCloud,
  Users,
  X,
} from 'lucide-react'
import { useState } from 'react'
import { Link, NavLink, Navigate, Outlet, useLocation } from 'react-router-dom'
import { assets } from '../assets'
import { useCms } from '../hooks/useCms'
import { isSupabaseConfigured } from '../lib/supabase'
import './admin.css'

export function AdminLayout() {
  const {
    session,
    authChecked,
    signOut,
    workspace,
    enquiries,
    publishChanges,
  } = useCms()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [publishing, setPublishing] = useState(false)
  const [statusMsg, setStatusMsg] = useState('')
  const location = useLocation()

  if (!authChecked) return null
  if (!session) {
    return <Navigate to="/admin/login" replace />
  }

  const unreadEnquiries = enquiries.filter((e) => e.status === 'new').length
  const isEditorRoute = location.pathname.startsWith('/admin/editor')

  const handlePublish = async () => {
    setPublishing(true)
    await publishChanges(`Published from Admin v${workspace.publishedVersion + 1}`)
    setPublishing(false)
    setStatusMsg('Live site updated')
    window.setTimeout(() => setStatusMsg(''), 2500)
  }

  return (
    <div className="adm-root">
      <aside className={`adm-sidebar${sidebarOpen ? ' is-open' : ''}`} aria-label="Admin navigation">
        <div className="adm-brand">
          <Link to="/admin" className="adm-brand-logo" onClick={() => setSidebarOpen(false)}>
            <img src={assets.brand.logo} alt="ICS" />
            <span className="adm-badge">CMS</span>
          </Link>
          <button
            type="button"
            className="adm-menu-btn"
            aria-label="Close navigation"
            onClick={() => setSidebarOpen(false)}
          >
            <X size={16} />
          </button>
        </div>

        <nav className="adm-nav">
          <p className="adm-nav-group">Studio</p>
          <NavLink
            to="/admin"
            end
            onClick={() => setSidebarOpen(false)}
            className={({ isActive }) => `adm-nav-link${isActive ? ' is-active' : ''}`}
          >
            <LayoutDashboard size={16} /> Dashboard Overview
          </NavLink>
          <NavLink
            to="/admin/editor"
            onClick={() => setSidebarOpen(false)}
            className={({ isActive }) => `adm-nav-link${isActive ? ' is-active' : ''}`}
          >
            <LayoutTemplate size={16} /> Visual Website Editor
          </NavLink>
          <NavLink
            to="/admin/sections"
            onClick={() => setSidebarOpen(false)}
            className={({ isActive }) => `adm-nav-link${isActive ? ' is-active' : ''}`}
          >
            <Layers size={16} /> Sections & Revisions
          </NavLink>
          <NavLink
            to="/admin/navigation"
            onClick={() => setSidebarOpen(false)}
            className={({ isActive }) => `adm-nav-link${isActive ? ' is-active' : ''}`}
          >
            <Compass size={16} /> Navigation Menu
          </NavLink>

          <p className="adm-nav-group">Content & Media</p>
          <NavLink
            to="/admin/enquiries"
            onClick={() => setSidebarOpen(false)}
            className={({ isActive }) => `adm-nav-link${isActive ? ' is-active' : ''}`}
          >
            <Mail size={16} /> Contact Enquiries
            {unreadEnquiries > 0 && <span className="adm-nav-count">{unreadEnquiries}</span>}
          </NavLink>
          <NavLink
            to="/admin/portfolio"
            onClick={() => setSidebarOpen(false)}
            className={({ isActive }) => `adm-nav-link${isActive ? ' is-active' : ''}`}
          >
            <Briefcase size={16} /> Portfolio
          </NavLink>
          <NavLink
            to="/admin/services"
            onClick={() => setSidebarOpen(false)}
            className={({ isActive }) => `adm-nav-link${isActive ? ' is-active' : ''}`}
          >
            <Sparkles size={16} /> Services
          </NavLink>
          <NavLink
            to="/admin/brands"
            onClick={() => setSidebarOpen(false)}
            className={({ isActive }) => `adm-nav-link${isActive ? ' is-active' : ''}`}
          >
            <Users size={16} /> Client Logos
          </NavLink>
          <NavLink
            to="/admin/testimonials"
            onClick={() => setSidebarOpen(false)}
            className={({ isActive }) => `adm-nav-link${isActive ? ' is-active' : ''}`}
          >
            <MessageSquareQuote size={16} /> Testimonials
          </NavLink>
          <NavLink
            to="/admin/faqs"
            onClick={() => setSidebarOpen(false)}
            className={({ isActive }) => `adm-nav-link${isActive ? ' is-active' : ''}`}
          >
            <HelpCircle size={16} /> FAQs
          </NavLink>
          <NavLink
            to="/admin/media"
            onClick={() => setSidebarOpen(false)}
            className={({ isActive }) => `adm-nav-link${isActive ? ' is-active' : ''}`}
          >
            <ImageIcon size={16} /> Media Library
          </NavLink>

          <p className="adm-nav-group">System</p>
          <NavLink
            to="/admin/seo"
            onClick={() => setSidebarOpen(false)}
            className={({ isActive }) => `adm-nav-link${isActive ? ' is-active' : ''}`}
          >
            <Search size={16} /> SEO Settings
          </NavLink>
          <NavLink
            to="/admin/theme"
            onClick={() => setSidebarOpen(false)}
            className={({ isActive }) => `adm-nav-link${isActive ? ' is-active' : ''}`}
          >
            <Palette size={16} /> Global Theme
          </NavLink>
        </nav>

        <div className="adm-sidebar-foot">
          <div className="adm-user-meta">
            <strong>{session.fullName}</strong>
            <div>{session.email}</div>
          </div>
          <button
            type="button"
            className="adm-btn is-sm"
            onClick={() => void signOut()}
          >
            <LogOut size={14} /> Logout
          </button>
        </div>
      </aside>

      <div className="adm-main-wrap">
        <header className="adm-topbar">
          <div className="adm-topbar-left">
            <button
              type="button"
              className="adm-menu-btn"
              aria-label="Open navigation"
              onClick={() => setSidebarOpen(true)}
            >
              <Menu size={18} />
            </button>

            <span className={`adm-badge ${isSupabaseConfigured ? 'is-blue' : 'is-coral'}`}>
              {isSupabaseConfigured ? 'Supabase Sync' : 'Local Storage Mode'}
            </span>

            {workspace.hasUnpublishedChanges ? (
              <span className="adm-badge is-coral">Unpublished Draft</span>
            ) : (
              <span className="adm-badge">Published v{workspace.publishedVersion}</span>
            )}

            {statusMsg && (
              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '5px',
                  fontSize: '0.8rem',
                  color: '#daff55',
                }}
              >
                <CheckCircle2 size={14} /> {statusMsg}
              </span>
            )}
          </div>

          <div className="adm-topbar-actions">
            <a
              href="/?preview=draft"
              target="_blank"
              rel="noopener noreferrer"
              className="adm-btn is-sm"
            >
              <ExternalLink size={14} /> Preview Draft
            </a>
            <a
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className="adm-btn is-sm"
            >
              View Live Site
            </a>
            <button
              type="button"
              className="adm-btn is-primary is-sm"
              disabled={publishing}
              onClick={() => void handlePublish()}
            >
              <UploadCloud size={14} />
              <span>{publishing ? 'Publishing...' : 'Publish Changes'}</span>
            </button>
          </div>
        </header>

        <main className={`adm-content${isEditorRoute ? ' is-flush' : ''}`}>
          <Outlet />
        </main>
      </div>
    </div>
  )
}
