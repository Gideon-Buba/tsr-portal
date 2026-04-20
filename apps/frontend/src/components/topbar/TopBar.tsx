import { useLocation } from 'react-router-dom'
import { ChevronRight, Bell } from 'lucide-react'

const breadcrumbMap: Record<string, string[]> = {
  '/dashboard':         ['Dashboard'],
  '/reports':           ['Reports'],
  '/reviews':           ['Reports', 'Review Queue'],
  '/admin/users':       ['Administration', 'Users'],
  '/admin/periods':     ['Administration', 'Periods'],
  '/admin/org':         ['Administration', 'Org Structure'],
}

function resolveCrumbs(pathname: string): string[] {
  if (breadcrumbMap[pathname]) return breadcrumbMap[pathname]
  if (pathname.includes('/submit')) return ['Reports', 'Submit Report']
  if (pathname.includes('/review')) return ['Reports', 'Review Report']
  return ['—']
}

export default function TopBar() {
  const { pathname } = useLocation()
  const crumbs = resolveCrumbs(pathname)

  return (
    <header className="flex items-center justify-between h-14 px-8 border-b border-border bg-bg-base flex-shrink-0">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-1.5">
        {crumbs.map((crumb, i) => (
          <span key={crumb} className="flex items-center gap-1.5">
            {i > 0 && <ChevronRight size={12} strokeWidth={1.5} className="text-text-muted" />}
            <span
              className={
                i === crumbs.length - 1
                  ? 'text-text-primary text-sm font-medium'
                  : 'text-text-muted text-sm'
              }
            >
              {crumb}
            </span>
          </span>
        ))}
      </nav>

      {/* Actions */}
      <div className="flex items-center gap-2">
        <button
          aria-label="Notifications"
          className="w-9 h-9 rounded flex items-center justify-center text-text-secondary hover:bg-bg-subtle hover:text-text-primary transition-colors duration-120"
        >
          <Bell size={16} strokeWidth={1.5} />
        </button>
      </div>
    </header>
  )
}
