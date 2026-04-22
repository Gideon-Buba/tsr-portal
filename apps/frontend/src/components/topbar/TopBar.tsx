import { useLocation } from 'react-router-dom'
import { ChevronRight, Bell, Menu } from 'lucide-react'

const breadcrumbMap: Record<string, string[]> = {
  '/dashboard':     ['Dashboard'],
  '/initiatives':   ['D/H Strategic Initiatives', 'Initiative Registry'],
  '/reports':       ['Reports', 'All Reports'],
  '/reviews':       ['Reports', 'Review Queue'],
  '/admin/users':   ['Administration', 'Users'],
  '/admin/periods': ['Administration', 'Periods'],
  '/admin/org':     ['Administration', 'Org Structure'],
}

function resolveCrumbs(pathname: string): string[] {
  if (breadcrumbMap[pathname]) return breadcrumbMap[pathname]
  if (pathname.startsWith('/initiatives/')) return ['D/H Strategic Initiatives', 'Initiative Detail']
  if (pathname.includes('/submit')) return ['Reports', 'Submit Report']
  if (pathname.includes('/review')) return ['Reports', 'Review Report']
  return ['—']
}

interface TopBarProps {
  onMenuClick: () => void
}

export default function TopBar({ onMenuClick }: TopBarProps) {
  const { pathname } = useLocation()
  const crumbs = resolveCrumbs(pathname)

  return (
    <header className="flex items-center justify-between h-14 px-4 lg:px-6 border-b border-border bg-bg-surface flex-shrink-0">
      <div className="flex items-center gap-3">
        {/* Hamburger — mobile only */}
        <button
          onClick={onMenuClick}
          aria-label="Open sidebar"
          className="lg:hidden w-9 h-9 flex items-center justify-center rounded text-text-secondary hover:bg-bg-subtle hover:text-text-primary transition-colors"
        >
          <Menu size={18} strokeWidth={1.5} />
        </button>

        {/* Breadcrumb */}
        <nav className="flex items-center gap-1.5">
          {crumbs.map((crumb, i) => (
            <span key={crumb} className="flex items-center gap-1.5">
              {i > 0 && <ChevronRight size={12} strokeWidth={1.5} className="text-text-muted" />}
              <span
                className={
                  i === crumbs.length - 1
                    ? 'text-text-primary text-sm font-medium'
                    : 'text-text-muted text-sm hidden sm:inline'
                }
              >
                {crumb}
              </span>
            </span>
          ))}
        </nav>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-1">
        <button
          aria-label="Notifications"
          className="w-9 h-9 flex items-center justify-center rounded text-text-secondary hover:bg-bg-subtle hover:text-text-primary transition-colors"
        >
          <Bell size={16} strokeWidth={1.5} />
        </button>
      </div>
    </header>
  )
}
