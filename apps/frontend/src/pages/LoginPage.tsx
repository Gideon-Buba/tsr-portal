import { useState } from 'react'
import { Eye, EyeOff, Loader2 } from 'lucide-react'

export default function LoginPage() {
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setTimeout(() => setLoading(false), 1500)
  }

  return (
    <div className="min-h-screen bg-bg-base flex items-center justify-center px-4">
      <div className="w-full max-w-sm animate-fade-in">

        {/* Logo mark */}
        <div className="flex items-center gap-3 mb-10">
          <div className="w-9 h-9 rounded-md bg-accent flex items-center justify-center flex-shrink-0">
            <span className="font-syne font-bold text-text-inverse text-base leading-none">T</span>
          </div>
          <div>
            <p className="font-syne font-semibold text-text-primary text-[15px] leading-tight">TSR Portal</p>
            <p className="text-text-muted text-xs mt-0.5">Nigeria Revenue Service</p>
          </div>
        </div>

        {/* Heading */}
        <h1 className="font-syne font-bold text-text-primary text-2xl mb-1">Sign in</h1>
        <p className="text-text-secondary text-sm mb-8">
          Transformation &amp; Strategy Reporting — internal access only.
        </p>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label htmlFor="email" className="block text-text-secondary text-xs font-medium uppercase tracking-wider mb-1.5">
              Email address
            </label>
            <input
              id="email"
              type="email"
              required
              autoComplete="email"
              placeholder="you@nrs.gov.ng"
              className="w-full bg-bg-elevated border border-border rounded px-3 py-2.5 text-text-primary text-sm placeholder:text-text-muted focus:border-accent focus:outline-none transition-colors"
            />
          </div>

          <div>
            <label htmlFor="password" className="block text-text-secondary text-xs font-medium uppercase tracking-wider mb-1.5">
              Password
            </label>
            <div className="relative">
              <input
                id="password"
                type={showPassword ? 'text' : 'password'}
                required
                autoComplete="current-password"
                placeholder="••••••••"
                className="w-full bg-bg-elevated border border-border rounded px-3 py-2.5 pr-10 text-text-primary text-sm placeholder:text-text-muted focus:border-accent focus:outline-none transition-colors"
              />
              <button
                type="button"
                onClick={() => setShowPassword((p) => !p)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-text-muted hover:text-text-secondary transition-colors"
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
            className="w-full bg-accent hover:bg-accent-hover text-text-inverse font-medium text-sm rounded py-2.5 flex items-center justify-center gap-2 transition-colors duration-120 disabled:opacity-70"
          >
            {loading && <Loader2 size={15} strokeWidth={1.5} className="animate-spin" />}
            {loading ? 'Signing in…' : 'Sign in'}
          </button>
        </form>

        <p className="text-text-muted text-xs text-center mt-8">
          Access is provisioned by your system administrator.
        </p>
      </div>
    </div>
  )
}
