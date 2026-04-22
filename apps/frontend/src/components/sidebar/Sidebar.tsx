import { NavLink } from 'react-router-dom'
import { useNavigate } from 'react-router-dom'
import {
  LayoutDashboard,
  FileText,
  ClipboardCheck,
  Users,
  Calendar,
  Building2,
  Rocket,
  X,
  LogOut,
  type LucideIcon,
} from 'lucide-react'

interface NavItem {
  label: string
  to: string
  icon: LucideIcon
}

interface NavGroup {
  label: string
  items: NavItem[]
}

const navGroups: NavGroup[] = [
  {
    label: 'Overview',
    items: [
      { label: 'Dashboard', to: '/dashboard', icon: LayoutDashboard },
    ],
  },
  {
    label: 'D/H Strategic Initiatives',
    items: [
      { label: 'Initiative Registry', to: '/initiatives', icon: Rocket },
    ],
  },
  {
    label: 'Reports',
    items: [
      { label: 'All Reports',   to: '/reports', icon: FileText       },
      { label: 'Review Queue',  to: '/reviews', icon: ClipboardCheck },
    ],
  },
  {
    label: 'Administration',
    items: [
      { label: 'Users',         to: '/admin/users',    icon: Users     },
      { label: 'Periods',       to: '/admin/periods',  icon: Calendar  },
      { label: 'Org Structure', to: '/admin/org',      icon: Building2 },
    ],
  },
]

function NavItemRow({ item }: { item: NavItem }) {
  const Icon = item.icon
  return (
    <NavLink
      to={item.to}
      className={({ isActive }) =>
        [
          'flex items-center gap-3 mx-2 px-3 py-2.5 rounded text-sm font-medium transition-colors duration-150 border-l-2',
          isActive
            ? 'bg-[rgba(196,18,48,0.12)] text-[#C41230] border-[#C41230]'
            : 'text-[#9BA3BF] hover:bg-[rgba(255,255,255,0.05)] hover:text-white border-transparent',
        ].join(' ')
      }
    >
      <Icon size={16} strokeWidth={1.5} className="flex-shrink-0" />
      {item.label}
    </NavLink>
  )
}

interface SidebarProps {
  open: boolean
  onClose: () => void
}

export default function Sidebar({ open, onClose }: SidebarProps) {
  const navigate = useNavigate()

  function logout() {
    localStorage.removeItem('access_token')
    navigate('/login')
  }

  return (
    <>
      {/*
        Desktop: static flex child (always visible, takes up space in the flex row).
        Mobile:  fixed overlay that slides in/out.
      */}
      <aside
        className={[
          // Shared styles
          'flex flex-col bg-sidebar border-r border-sidebar-border w-[240px] flex-shrink-0',
          // Desktop: always visible, part of normal flow
          'lg:static lg:translate-x-0 lg:h-full',
          // Mobile: fixed overlay
          'fixed inset-y-0 left-0 z-30 h-full transition-transform duration-200 ease-out',
          open ? 'translate-x-0' : '-translate-x-full lg:translate-x-0',
        ].join(' ')}
      >
        {/* Logo + mobile close */}
        <div className="flex items-center justify-between gap-3 px-4 py-4 border-b border-[#242D40]">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-8 h-8 rounded-md bg-[#C41230] flex items-center justify-center flex-shrink-0 shadow-lg shadow-red-900/30">
              <span className="font-syne font-bold text-white text-sm leading-none">T</span>
            </div>
            <div className="min-w-0">
              <p className="font-syne font-semibold text-white text-[13px] leading-tight truncate">TSR Portal</p>
              <p className="text-[#5C6480] text-[11px] leading-tight mt-0.5 truncate">NRS · T&amp;S Group</p>
            </div>
          </div>

          {/* Close button — mobile only */}
          <button
            onClick={onClose}
            aria-label="Close sidebar"
            className="lg:hidden flex-shrink-0 w-8 h-8 flex items-center justify-center rounded text-[#9BA3BF] hover:text-white hover:bg-[rgba(255,255,255,0.07)] transition-colors"
          >
            <X size={16} strokeWidth={1.5} />
          </button>
        </div>

        {/* Nav */}
        <nav className="flex-1 overflow-y-auto py-2">
          {navGroups.map((group) => (
            <div key={group.label} className="mb-1">
              <p className="px-5 pt-5 pb-1 text-[10px] font-medium uppercase tracking-widest text-[#3E4560]">
                {group.label}
              </p>
              {group.items.map((item) => (
                <NavItemRow key={item.to} item={item} />
              ))}
            </div>
          ))}
        </nav>

        {/* User info + logout */}
        <div className="border-t border-[#242D40] px-4 py-4">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-[#C41230] flex items-center justify-center flex-shrink-0">
              <span className="text-white text-xs font-semibold">GD</span>
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-white text-[13px] font-medium leading-tight truncate">Group Director</p>
              <p className="text-[#5C6480] text-[11px] leading-tight mt-0.5 font-mono truncate">gd@nrs.gov.ng</p>
            </div>
            <button
              onClick={logout}
              aria-label="Log out"
              className="flex-shrink-0 w-8 h-8 flex items-center justify-center rounded text-[#5C6480] hover:text-[#C41230] hover:bg-[rgba(196,18,48,0.1)] transition-colors"
            >
              <LogOut size={15} strokeWidth={1.5} />
            </button>
          </div>
        </div>
      </aside>
    </>
  )
}
