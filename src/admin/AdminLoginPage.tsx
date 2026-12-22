import { zodResolver } from '@hookform/resolvers/zod'
import { ArrowRight, Lock, ShieldCheck } from 'lucide-react'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { assets } from '../assets'
import { useCms } from '../hooks/useCms'
import { isSupabaseConfigured } from '../lib/supabase'
import { adminLoginSchema } from '../schemas/cmsSchemas'
import './admin.css'

interface LoginValues {
  email: string
  password: string
}

export function AdminLoginPage() {
  const { session, signIn } = useCms()
  const navigate = useNavigate()
  const [authError, setAuthError] = useState('')

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginValues>({
    resolver: zodResolver(adminLoginSchema),
    defaultValues: {
      email: isSupabaseConfigured ? '' : 'admin@ics.studio',
      password: isSupabaseConfigured ? '' : 'ics-studio',
    },
  })

  if (session) {
    return <Navigate to="/admin" replace />
  }

  const onSubmit = async (values: LoginValues) => {
    setAuthError('')
    const res = await signIn(values.email, values.password)
    if (!res.ok) {
      setAuthError(res.error)
      return
    }
    navigate('/admin', { replace: true })
  }

  return (
    <div className="adm-login-page">
      <form className="adm-login-card" onSubmit={(e) => void handleSubmit(onSubmit)(e)}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <img
            src={assets.brand.logo}
            alt="ICS"
            style={{ height: '28px', width: 'auto', filter: 'brightness(0) invert(1)' }}
          />
          <span className={`adm-badge ${isSupabaseConfigured ? 'is-blue' : 'is-coral'}`}>
            {isSupabaseConfigured ? 'Supabase Auth' : 'Local Studio Mode'}
          </span>
        </div>

        <div>
          <h1 style={{ margin: 0, fontFamily: 'var(--font-display)', fontSize: '1.5rem' }}>
            Studio Admin CMS
          </h1>
          <p style={{ margin: '6px 0 0', fontSize: '0.875rem', color: '#b5b5c2' }}>
            Sign in to customize sections, media, design tokens, and manage client enquiries.
          </p>
        </div>

        {!isSupabaseConfigured && (
          <div
            style={{
              padding: '10px 12px',
              borderRadius: '10px',
              background: 'rgba(218, 255, 85, 0.08)',
              border: '1px solid rgba(218, 255, 85, 0.28)',
              fontSize: '0.8rem',
              color: '#e8e8f2',
            }}
          >
            <strong style={{ color: '#daff55' }}>Ready to use locally:</strong> No{' '}
            <code>VITE_SUPABASE_URL</code> is configured yet, so edits & Contact enquiries save
            locally in this browser. Defaults are prefilled below.
          </div>
        )}

        <div className="adm-field">
          <label htmlFor="adm-email">Admin Email</label>
          <input
            id="adm-email"
            type="email"
            className="adm-input"
            autoComplete="email"
            {...register('email')}
          />
          {errors.email && <p className="adm-error">{errors.email.message}</p>}
        </div>

        <div className="adm-field">
          <label htmlFor="adm-password">Password / Passphrase</label>
          <input
            id="adm-password"
            type="password"
            className="adm-input"
            autoComplete="current-password"
            {...register('password')}
          />
          {errors.password && <p className="adm-error">{errors.password.message}</p>}
        </div>

        {authError && (
          <p className="adm-error" role="alert">
            {authError}
          </p>
        )}

        <button type="submit" className="adm-btn is-primary" disabled={isSubmitting}>
          <Lock size={15} />
          <span>{isSubmitting ? 'Signing in...' : 'Open Admin Dashboard'}</span>
          <ArrowRight size={15} />
        </button>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            fontSize: '0.78rem',
            color: '#9c9caf',
          }}
        >
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
            <ShieldCheck size={14} color="#8f78fa" /> Protected /admin workspace
          </span>
          <Link to="/" style={{ color: '#ffffff' }}>
            Back to website
          </Link>
        </div>
      </form>
    </div>
  )
}
