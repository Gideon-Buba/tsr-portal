import { NavLink, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  FileText,
  ClipboardCheck,
  Users,
  Calendar,
  Building2,
  LogOut,
  TrendingUp,
  type LucideIcon,
} from "lucide-react";

interface NavItem {
  label: string;
  to: string;
  icon: LucideIcon;
}

interface NavGroup {
  label: string;
  items: NavItem[];
}

const navGroups: NavGroup[] = [
  {
    label: "Overview",
    items: [{ label: "Dashboard", to: "/dashboard", icon: LayoutDashboard }],
  },
  {
    label: "Initiatives",
    items: [
      { label: "Strategic Initiatives", to: "/initiatives", icon: TrendingUp },
    ],
  },
  {
    label: "Reports",
    items: [
      { label: "All Reports", to: "/reports", icon: FileText },
      { label: "Review Queue", to: "/reviews", icon: ClipboardCheck },
    ],
  },
  {
    label: "Administration",
    items: [
      { label: "Users", to: "/admin/users", icon: Users },
      { label: "Periods", to: "/admin/periods", icon: Calendar },
      { label: "Org Structure", to: "/admin/org", icon: Building2 },
    ],
  },
];

function NavItemRow({ item }: { item: NavItem }) {
  const Icon = item.icon;
  return (
    <NavLink
      to={item.to}
      className={({ isActive }) =>
        [
          "flex items-center gap-3 px-4 py-[10px] rounded text-sm font-medium transition-colors duration-150",
          isActive
            ? "bg-accent-dim text-accent border-l-2 border-accent pl-[14px]"
            : "text-text-secondary hover:bg-[rgba(255,255,255,0.05)] hover:text-white border-l-2 border-transparent pl-[14px]",
        ].join(" ")
      }
    >
      <Icon size={16} strokeWidth={1.5} />
      {item.label}
    </NavLink>
  );
}

export default function Sidebar() {
  const navigate = useNavigate()

  function handleLogout() {
    localStorage.removeItem('access_token')
    navigate('/login')
  }

  return (
    <aside className="fixed inset-y-0 left-0 flex flex-col w-sidebar bg-sidebar border-r border-sidebar-border z-20">
      {/* Logo */}
      <div className="flex items-center gap-3 px-5 py-5 border-b border-sidebar-border">
        <div className="w-7 h-7 rounded bg-accent flex items-center justify-center flex-shrink-0">
          <span className="font-syne font-800 text-text-inverse text-xs leading-none">
            T
          </span>
        </div>
        <div>
          <p className="font-syne font-semibold text-white text-[13px] leading-tight">
            TSR Portal
          </p>
          <p className="text-text-muted text-[11px] leading-tight mt-0.5">
            NRS · T&amp;S Group
          </p>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto py-3 space-y-1">
        {navGroups.map((group) => (
          <div key={group.label}>
            <p className="px-4 pt-4 pb-1.5 text-[10px] font-medium uppercase tracking-widest text-text-muted">
              {group.label}
            </p>
            {group.items.map((item) => (
              <NavItemRow key={item.to} item={item} />
            ))}
          </div>
        ))}
      </nav>

      {/* User info + logout */}
      <div className="border-t border-sidebar-border px-4 py-4">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-[rgba(255,255,255,0.08)] flex items-center justify-center flex-shrink-0">
            <span className="text-white text-xs font-medium">GD</span>
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-white text-[13px] font-medium leading-tight truncate">
              Group Director
            </p>
            <p className="text-text-muted text-[11px] leading-tight mt-0.5 font-mono truncate">
              gd@nrs.gov.ng
            </p>
          </div>
          <button
            onClick={handleLogout}
            aria-label="Sign out"
            className="flex-shrink-0 w-7 h-7 rounded flex items-center justify-center text-text-muted hover:text-accent hover:bg-accent-dim transition-colors duration-150"
          >
            <LogOut size={14} strokeWidth={1.5} />
          </button>
        </div>
      </div>
    </aside>
  );
}
