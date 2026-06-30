import { useState } from 'react'
import { Eye, EyeOff, Loader2, ShieldCheck, BarChart3, Users2 } from 'lucide-react'

// ─── Left panel decorative pill ───────────────────────────────────────────────

function Pill({ label }: { label: string }) {
  return (
    <span style={{
      display: 'inline-flex',
      alignItems: 'center',
      gap: 6,
      background: 'rgba(255,255,255,0.06)',
      border: '1px solid rgba(255,255,255,0.10)',
      borderRadius: 100,
      padding: '5px 12px',
      fontSize: 11,
      fontWeight: 500,
      color: 'rgba(255,255,255,0.55)',
      letterSpacing: '0.03em',
    }}>
      {label}
    </span>
  )
}

// ─── Component ────────────────────────────────────────────────────────────────

export default function LoginPage() {
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [errorMsg, setErrorMsg] = useState<string | null>(null)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setErrorMsg(null)

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      })

      if (!res.ok) {
        setErrorMsg('Invalid email or password.')
        return
      }

      const data = (await res.json()) as { access_token: string }
      localStorage.setItem('access_token', data.access_token)

      // Decode role from JWT payload (base64, no signature check needed client-side)
      const payload = JSON.parse(atob(data.access_token.split('.')[1])) as { role: string }
      if (payload.role === 'ADMIN') {
        window.location.href = '/admin/users'
      } else if (payload.role === 'UNIT_HEAD') {
        window.location.href = '/reports'
      } else if (payload.role === 'DEPT_HEAD') {
        window.location.href = '/initiatives'
      } else {
        window.location.href = '/dashboard'
      }
    } catch {
      setErrorMsg('Could not reach the server. Try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ display: 'flex', minHeight: '100vh', fontFamily: 'DM Sans, sans-serif' }}>

      {/* ── Left panel ──────────────────────────────────────────────────────── */}
      <div
        style={{
          flex: '0 0 50%',
          background: '#18202E',
          position: 'relative',
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '48px 56px',
        }}
        className="hidden md:flex"
      >
        {/* Decorative large circle */}
        <div style={{
          position: 'absolute',
          top: -160,
          right: -160,
          width: 520,
          height: 520,
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(196,18,48,0.18) 0%, transparent 70%)',
          pointerEvents: 'none',
        }} />

        {/* Decorative bottom circle */}
        <div style={{
          position: 'absolute',
          bottom: -200,
          left: -100,
          width: 440,
          height: 440,
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(196,18,48,0.10) 0%, transparent 70%)',
          pointerEvents: 'none',
        }} />

        {/* Subtle dot grid */}
        <div style={{
          position: 'absolute',
          inset: 0,
          backgroundImage: 'radial-gradient(rgba(255,255,255,0.045) 1px, transparent 1px)',
          backgroundSize: '28px 28px',
          pointerEvents: 'none',
        }} />

        {/* Top — logo */}
        <div style={{ position: 'relative', zIndex: 1 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{
              background: '#fff',
              borderRadius: 6,
              padding: '5px 8px',
              flexShrink: 0,
            }}>
              <img src="/nrs-logo.png" alt="NRS" style={{ height: 24, width: 'auto', display: 'block' }} />
            </div>
            <div>
              <p style={{ fontFamily: 'Syne, sans-serif', fontWeight: 700, color: '#fff', fontSize: 14, lineHeight: 1.2, margin: 0 }}>
                TSR Portal
              </p>
              <p style={{ color: 'rgba(255,255,255,0.4)', fontSize: 11, margin: '2px 0 0', letterSpacing: '0.03em' }}>
                T&amp;S Group
              </p>
            </div>
          </div>
        </div>

        {/* Middle — headline + body */}
        <div style={{ position: 'relative', zIndex: 1 }}>
          {/* Accent bar */}
          <div style={{ width: 36, height: 3, background: '#C41230', borderRadius: 2, marginBottom: 24 }} />

          <h2 style={{
            fontFamily: 'Syne, sans-serif',
            fontWeight: 800,
            color: '#fff',
            fontSize: 'clamp(24px, 2.4vw, 32px)',
            lineHeight: 1.25,
            margin: '0 0 20px',
            letterSpacing: '-0.02em',
          }}>
            Transformation &amp; Strategy<br />Workflow Portal
          </h2>

          <p style={{
            color: 'rgba(255,255,255,0.52)',
            fontSize: 14,
            lineHeight: 1.7,
            margin: '0 0 36px',
            maxWidth: 360,
          }}>
            The Transformation &amp; Strategy Group's internal reporting portal —
            structured, role-scoped, and built for accountability across all five departments.
          </p>

          {/* Feature chips */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'rgba(255,255,255,0.45)', fontSize: 12 }}>
              <ShieldCheck size={14} strokeWidth={1.5} style={{ color: '#C41230', flexShrink: 0 }} />
              Role-based access
            </div>
            <div style={{ width: '100%', height: 0 }} />
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'rgba(255,255,255,0.45)', fontSize: 12 }}>
              <BarChart3 size={14} strokeWidth={1.5} style={{ color: '#C41230', flexShrink: 0 }} />
              Consolidated GD dashboard
            </div>
            <div style={{ width: '100%', height: 0 }} />
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'rgba(255,255,255,0.45)', fontSize: 12 }}>
              <Users2 size={14} strokeWidth={1.5} style={{ color: '#C41230', flexShrink: 0 }} />
              5 departments · 8 divisions
            </div>
          </div>
        </div>

        {/* Bottom — pills */}
        <div style={{ position: 'relative', zIndex: 1, display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          <Pill label="Internal Use Only" />
          <Pill label="NRS Confidential" />
        </div>
      </div>

      {/* ── Right panel ─────────────────────────────────────────────────────── */}
      <div style={{
        flex: 1,
        background: 'var(--color-bg-base)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '48px 32px',
      }}>
        <div style={{ width: '100%', maxWidth: 380 }}>

          {/* Mobile-only logo */}
          <div className="flex md:hidden items-center gap-3 mb-10">
            <div style={{ background: '#18202E', borderRadius: 6, padding: '5px 8px', flexShrink: 0 }}>
              <img src="/nrs-logo.png" alt="NRS" style={{ height: 22, width: 'auto', display: 'block' }} />
            </div>
            <div>
              <p style={{ fontFamily: 'Syne, sans-serif', fontWeight: 700, fontSize: 14, margin: 0 }}>TSR Portal</p>
              <p style={{ fontSize: 11, color: 'var(--color-text-muted)', margin: '2px 0 0' }}>T&amp;S Group</p>
            </div>
          </div>

          {/* Heading */}
          <h1 style={{
            fontFamily: 'Syne, sans-serif',
            fontWeight: 800,
            color: 'var(--color-text-primary)',
            fontSize: 26,
            margin: '0 0 6px',
            letterSpacing: '-0.02em',
          }}>
            Welcome back
          </h1>
          <p style={{ color: 'var(--color-text-secondary)', fontSize: 13.5, margin: '0 0 36px', lineHeight: 1.5 }}>
            Sign in to your TSR Portal account.<br />
            <span style={{ fontSize: 12, color: 'var(--color-text-muted)' }}>Internal access only — provisioned by admin.</span>
          </p>

          {/* Error */}
          {errorMsg && (
            <div style={{
              background: 'rgba(220,38,38,0.07)',
              border: '1px solid rgba(220,38,38,0.22)',
              borderRadius: 7,
              padding: '10px 14px',
              marginBottom: 20,
              fontSize: 13,
              color: 'var(--color-danger)',
            }}>
              {errorMsg}
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>

            <div>
              <label
                htmlFor="email"
                style={{ display: 'block', fontSize: 11, fontWeight: 600, color: 'var(--color-text-secondary)', textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: 7 }}
              >
                Email address
              </label>
              <input
                id="email"
                type="email"
                required
                autoComplete="email"
                placeholder="you@nrs.gov.ng"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                style={{
                  width: '100%',
                  background: 'var(--color-bg-surface)',
                  border: '1.5px solid var(--color-border)',
                  borderRadius: 8,
                  padding: '11px 14px',
                  fontSize: 14,
                  color: 'var(--color-text-primary)',
                  outline: 'none',
                  boxSizing: 'border-box',
                  transition: 'border-color 0.15s',
                }}
                onFocus={(e) => (e.currentTarget.style.borderColor = '#C41230')}
                onBlur={(e) => (e.currentTarget.style.borderColor = 'var(--color-border)')}
              />
            </div>

            <div>
              <label
                htmlFor="password"
                style={{ display: 'block', fontSize: 11, fontWeight: 600, color: 'var(--color-text-secondary)', textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: 7 }}
              >
                Password
              </label>
              <div style={{ position: 'relative' }}>
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoComplete="current-password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  style={{
                    width: '100%',
                    background: 'var(--color-bg-surface)',
                    border: '1.5px solid var(--color-border)',
                    borderRadius: 8,
                    padding: '11px 42px 11px 14px',
                    fontSize: 14,
                    color: 'var(--color-text-primary)',
                    outline: 'none',
                    boxSizing: 'border-box',
                    transition: 'border-color 0.15s',
                  }}
                  onFocus={(e) => (e.currentTarget.style.borderColor = '#C41230')}
                  onBlur={(e) => (e.currentTarget.style.borderColor = 'var(--color-border)')}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((p) => !p)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  style={{
                    position: 'absolute',
                    right: 13,
                    top: '50%',
                    transform: 'translateY(-50%)',
                    background: 'none',
                    border: 'none',
                    cursor: 'pointer',
                    padding: 0,
                    color: 'var(--color-text-muted)',
                    display: 'flex',
                    alignItems: 'center',
                  }}
                >
                  {showPassword
                    ? <EyeOff size={15} strokeWidth={1.5} />
                    : <Eye size={15} strokeWidth={1.5} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              style={{
                width: '100%',
                background: loading ? 'rgba(196,18,48,0.7)' : '#C41230',
                color: '#fff',
                border: 'none',
                borderRadius: 8,
                padding: '12px 0',
                fontSize: 14,
                fontWeight: 600,
                cursor: loading ? 'not-allowed' : 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 8,
                transition: 'background 0.15s',
                marginTop: 4,
                letterSpacing: '0.01em',
                boxShadow: loading ? 'none' : '0 2px 8px rgba(196,18,48,0.25)',
              }}
              onMouseEnter={(e) => { if (!loading) e.currentTarget.style.background = '#A50F28' }}
              onMouseLeave={(e) => { if (!loading) e.currentTarget.style.background = '#C41230' }}
            >
              {loading && <Loader2 size={15} strokeWidth={1.5} style={{ animation: 'spin 1s linear infinite' }} />}
              {loading ? 'Signing in…' : 'Sign in'}
            </button>
          </form>

          {/* Footer note */}
          <p style={{ textAlign: 'center', fontSize: 11.5, color: 'var(--color-text-muted)', marginTop: 32, lineHeight: 1.6 }}>
            Having trouble accessing your account?<br />
            Contact your system administrator.
          </p>
        </div>
      </div>

      {/* Loader spin keyframe */}
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  )
}
