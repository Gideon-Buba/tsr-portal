import { createBrowserRouter, Navigate } from 'react-router-dom'
import ShellLayout from './layouts/ShellLayout'
import LoginPage from './pages/LoginPage'
import GDDashboardPage from './pages/GDDashboardPage'
import AllReportsPage from './pages/AllReportsPage'
import ReviewQueuePage from './pages/ReviewQueuePage'
import ReportSubmissionPage from './pages/ReportSubmissionPage'
import ReviewViewPage from './pages/ReviewViewPage'
import AdminUsersPage from './pages/AdminUsersPage'
import AdminPeriodsPage from './pages/AdminPeriodsPage'
import AdminOrgPage from './pages/AdminOrgPage'
import InitiativeRegistryPage from './pages/InitiativeRegistryPage'
import InitiativeDetailPage from './pages/InitiativeDetailPage'
import ReportDetailPage from './pages/ReportDetailPage'

function roleHome(): string {
  try {
    const token = localStorage.getItem('access_token')
    if (!token) return '/login'
    const payload = JSON.parse(atob(token.split('.')[1])) as { role: string }
    if (payload.role === 'ADMIN') return '/admin/users'
    if (payload.role === 'UNIT_HEAD') return '/reports'
    if (payload.role === 'DEPT_HEAD') return '/initiatives'
    return '/dashboard'
  } catch {
    return '/login'
  }
}

function RoleHome() {
  return <Navigate to={roleHome()} replace />
}

export const router = createBrowserRouter([
  {
    path: '/login',
    element: <LoginPage />,
  },
  {
    path: '/',
    element: <ShellLayout />,
    children: [
      { index: true,                         element: <RoleHome /> },
      { path: 'dashboard',                   element: <GDDashboardPage /> },
      { path: 'initiatives',                 element: <InitiativeRegistryPage /> },
      { path: 'initiatives/:id',             element: <InitiativeDetailPage /> },
      { path: 'reports',                     element: <AllReportsPage /> },
      { path: 'reports/:reportId',           element: <ReportDetailPage /> },
      { path: 'reports/:reportId/submit',    element: <ReportSubmissionPage /> },
      { path: 'reports/:reportId/review',    element: <ReviewViewPage /> },
      { path: 'reviews',                     element: <ReviewQueuePage /> },
      { path: 'admin/users',                 element: <AdminUsersPage /> },
      { path: 'admin/periods',               element: <AdminPeriodsPage /> },
      { path: 'admin/org',                   element: <AdminOrgPage /> },
    ],
  },
  {
    path: '*',
    element: <RoleHome />,
  },
])
