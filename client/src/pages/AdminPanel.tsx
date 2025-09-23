
import { Link, useLocation, Outlet, useNavigate } from 'react-router-dom'
import AdminGuard from '../components/AdminGuard'
import { useAuth } from '../hooks/useAuth'

export default function AdminPanel() {
  return (
    <AdminGuard>
      <AdminPanelContent />
    </AdminGuard>
  )
}

function AdminPanelContent() {
  const location = useLocation()
  const navigate = useNavigate()
  const { logout } = useAuth()

  const tabs = [
    { id: 'dashboard', label: 'Dashboard', icon: '📊', path: '/admin/dashboard' },
    { id: 'users', label: 'Users', icon: '👥', path: '/admin/users' },
    { id: 'series', label: 'Anime/TV Series', icon: '🎬', path: '/admin/series' },
    { id: 'content', label: 'Content Moderation', icon: '💬', path: '/admin/content' },
    { id: 'spoiler', label: 'Spoiler & Reports', icon: '🚫', path: '/admin/spoiler' },
    { id: 'analytics', label: 'Analytics', icon: '📈', path: '/admin/analytics' },
    { id: 'settings', label: 'Settings', icon: '⚙️', path: '/admin/settings' },
    { id: 'announcements', label: 'Announcements', icon: '📢', path: '/admin/announcements' }
  ]

  const isActive = (path: string) => location.pathname === path

  const handleLogout = () => {
    logout()
    navigate('/')
  }

  return (
    <div className="flex min-h-screen bg-gray-100 dark:bg-gray-900">
      {/* Sidebar */}
      <nav className="w-60 bg-white dark:bg-gray-800 shadow-md flex flex-col">
        <div className="p-4 text-2xl font-bold border-b border-gray-300 dark:border-gray-700">
          Admin Panel
        </div>
        <ul className="flex flex-col flex-grow">
          {tabs.map(tab => (
            <li key={tab.id}>
              <Link
                to={tab.path}
                className={`block px-4 py-3 flex items-center space-x-3 hover:bg-gray-200 dark:hover:bg-gray-700 focus:outline-none ${
                  isActive(tab.path)
                    ? 'bg-blue-600 text-white'
                    : 'text-gray-700 dark:text-gray-300'
                }`}
              >
                <span>{tab.icon}</span>
                <span>{tab.label}</span>
              </Link>
            </li>
          ))}
        </ul>
        <div className="p-4 border-t border-gray-300 dark:border-gray-700">
          <button
            onClick={handleLogout}
            className="w-full bg-red-600 hover:bg-red-700 text-white py-2 px-4 rounded"
          >
            Logout
          </button>
        </div>
      </nav>

      {/* Main Content */}
      <main className="flex-grow p-6 overflow-auto">
        <Outlet />
      </main>
    </div>
  )
}
