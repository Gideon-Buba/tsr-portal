import { Outlet } from 'react-router-dom'
import Sidebar from '../components/sidebar/Sidebar'
import TopBar from '../components/topbar/TopBar'

export default function ShellLayout() {
  return (
    <div className="flex h-full bg-bg-base">
      <Sidebar />

      {/* Offset for fixed sidebar */}
      <div className="flex flex-col flex-1 min-w-0 pl-sidebar">
        <TopBar />

        <main className="flex-1 overflow-y-auto">
          <div className="max-w-content mx-auto px-8 py-7 animate-fade-in">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  )
}
