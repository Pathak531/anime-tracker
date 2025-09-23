import { useEffect, useState, useMemo, useCallback } from 'react'
import api from '../../lib/api'
import { useAuth } from '../../hooks/useAuth'

interface User {
  _id: string
  username: string
  email: string  
  createdAt: string
  lastLogin?: string
  isAdmin: boolean
  isBanned: boolean
  isModerator: boolean
}

export default function UserManagement() {
  const { user, isAuthenticated } = useAuth()
  const [users, setUsers] = useState<User[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [filterStatus, setFilterStatus] = useState<'All' | 'Active' | 'Banned'>('All')
  const [sortConfig, setSortConfig] = useState<{ key: keyof User; direction: 'asc' | 'desc' }>({
    key: 'username',
    direction: 'asc',
  })
  const [reportedUsers, setReportedUsers] = useState<User[]>([])
  const [showReported, setShowReported] = useState(false)

  const fetchUsers = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const response = await api.get('/admin/users')
      const data = response.data as { users: User[] }
      setUsers(data.users)
    } catch (err: any) {
      if (err.response && err.response.status === 401) {
        setError('Unauthorized: Please login as an admin to view users.')
      } else {
        setError(err.message || 'Failed to fetch users')
      }
    } finally {
      setLoading(false)
    }
  }, [])

  const fetchReportedUsers = async () => {
    try {
      const response = await api.get('/admin/reported-users')
      const data = response.data as { reportedUsers: User[] }
      setReportedUsers(data.reportedUsers || [])
    } catch (err: any) {
      // Handle error silently or show message
    }
  }

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!isAuthenticated || !token) {
      setError('Authentication required. Please login to access this page.');
      setLoading(false)
      return;
    }
    if (!user?.isAdmin) {
      setError('Access denied: This page is for administrators only.');
      setLoading(false);
      return;
    }

    fetchUsers()
    fetchReportedUsers()
  }, [isAuthenticated, user, fetchUsers])

  const updateUserRole = useCallback(async (userId: string, role: 'admin' | 'moderator', value: boolean) => {
    try {
      await api.put(`/admin/users/${userId}/${role}`, { [role === 'admin' ? 'isAdmin' : 'isModerator']: value })
      fetchUsers()
    } catch (err: any) {
      setError(err.response?.data?.message || err.message || `Failed to update ${role} status`)
    }
  }, [fetchUsers])

  const setBanStatus = useCallback(async (userId: string, shouldBeBanned: boolean) => {
    try {
      await api.put(`/admin/users/${userId}/ban`, { banned: shouldBeBanned })
      fetchUsers()
    } catch (err: any) {
      setError(err.response?.data?.message || err.message || 'Failed to update ban status')
    }
  }, [fetchUsers])

  const sortedUsers = useMemo(() => {
    const filtered = users
      .filter(user => {
        if (filterStatus === 'All') return true
        return filterStatus === 'Banned' ? user.isBanned : !user.isBanned
      })
      .filter(user => user.username.toLowerCase().includes(searchTerm.toLowerCase()))

    return [...filtered].sort((a, b) => {
      const valA = a[sortConfig.key]
      const valB = b[sortConfig.key]

      if (valA == null) return 1
      if (valB == null) return -1

      if (valA < valB) return sortConfig.direction === 'asc' ? -1 : 1
      if (valA > valB) return sortConfig.direction === 'asc' ? 1 : -1
      return 0
    })
  }, [users, filterStatus, searchTerm, sortConfig])

  const handleSort = (key: keyof User) => {
    setSortConfig(prevConfig => {
      if (prevConfig.key === key) {
        return { key, direction: prevConfig.direction === 'asc' ? 'desc' : 'asc' }
      }
      return { key, direction: 'asc' }
    })
  }

  const renderSortArrow = (key: keyof User) => {
    if (sortConfig.key !== key) return null
    if (sortConfig.direction === 'asc') {
      return <span>&nbsp;▲</span>
    }
    return <span>&nbsp;▼</span>
  }

  const formatDate = (dateString?: string) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString();
  }

  return (
    <div>
      <h2 className="text-2xl font-bold mb-4">User Management</h2>
      <button
        className="mb-4 px-4 py-2 bg-blue-600 text-white rounded"
        onClick={() => setShowReported(!showReported)}
      >
        {showReported ? 'Show All Users' : 'Show Reported Users'}
      </button>
      {error && <div className="text-red-600 mb-4">{error}</div>}
      {loading ? (
        <div>Loading users...</div>
      ) : showReported ? (
        <div>
          <h3 className="text-xl font-semibold mb-2">Reported Users</h3>
          <table className="min-w-full border border-gray-300 dark:border-gray-700">
            <thead>
              <tr>
                <th className="border border-gray-300 dark:border-gray-700 px-4 py-2">Username</th>
                <th className="border border-gray-300 dark:border-gray-700 px-4 py-2">Email</th>
                <th className="border border-gray-300 dark:border-gray-700 px-4 py-2">Reason</th>
                <th className="border border-gray-300 dark:border-gray-700 px-4 py-2">Actions</th>
              </tr>
            </thead>
            <tbody>
              {reportedUsers.map(user => (
                <tr key={user._id}>
                  <td className="border border-gray-300 dark:border-gray-700 px-4 py-2">{user.username}</td>
                  <td className="border border-gray-300 dark:border-gray-700 px-4 py-2">{user.email}</td>
                  <td className="border border-gray-300 dark:border-gray-700 px-4 py-2">Reported by community</td>
                  <td className="border border-gray-300 dark:border-gray-700 px-4 py-2">
                    {/* Actions like View Profile, Ban, etc. */}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div>
          <div className="mb-4 flex gap-4">
            <input
              type="text"
              placeholder="Search by username"
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              className="border border-gray-300 dark:border-gray-700 px-2 py-1 rounded"
            />
            <select
              value={filterStatus}
              onChange={e => setFilterStatus(e.target.value as 'All' | 'Active' | 'Banned')}
              className="border border-gray-300 dark:border-gray-700 px-2 py-1 rounded"
            >
              <option value="All">All</option>
              <option value="Active">Active</option>
              <option value="Banned">Banned</option>
            </select>
          </div>
          <table className="min-w-full border border-gray-300 dark:border-gray-700">
            <thead>
              <tr>
                <th className="border border-gray-300 dark:border-gray-700 px-4 py-2 cursor-pointer" onClick={() => handleSort('username')}>Username{renderSortArrow('username')}</th>
                <th className="border border-gray-300 dark:border-gray-700 px-4 py-2 cursor-pointer" onClick={() => handleSort('email')}>Email{renderSortArrow('email')}</th>
                <th className="border border-gray-300 dark:border-gray-700 px-4 py-2 cursor-pointer" onClick={() => handleSort('createdAt')}>Join Date{renderSortArrow('createdAt')}</th>
                <th className="border border-gray-300 dark:border-gray-700 px-4 py-2 cursor-pointer" onClick={() => handleSort('lastLogin')}>Last Login{renderSortArrow('lastLogin')}</th>
                <th className="border border-gray-300 dark:border-gray-700 px-4 py-2">Status</th>
                <th className="border border-gray-300 dark:border-gray-700 px-4 py-2">Admin</th>
                <th className="border border-gray-300 dark:border-gray-700 px-4 py-2">Moderator</th>
                <th className="border border-gray-300 dark:border-gray-700 px-4 py-2">Banned</th>
                <th className="border border-gray-300 dark:border-gray-700 px-4 py-2">Actions</th>
              </tr>
            </thead>
            <tbody>
              {sortedUsers.map(user => (
                <tr key={user._id}>
                  <td className="border border-gray-300 dark:border-gray-700 px-4 py-2">{user.username}</td>
                  <td className="border border-gray-300 dark:border-gray-700 px-4 py-2">{user.email}</td>
                  <td className="border border-gray-300 dark:border-gray-700 px-4 py-2">{formatDate(user.createdAt)}</td>
                  <td className="border border-gray-300 dark:border-gray-700 px-4 py-2">{formatDate(user.lastLogin)}</td>
                  <td className="border border-gray-300 dark:border-gray-700 px-4 py-2">
                    <span className={`px-2 py-1 text-xs font-semibold rounded-full ${user.isBanned ? 'bg-red-200 text-red-800' : 'bg-green-200 text-green-800'}`}>{user.isBanned ? 'Banned' : 'Active'}</span>
                  </td>
                  <td className="border border-gray-300 dark:border-gray-700 px-4 py-2 text-center">
                    <input
                      type="checkbox"
                      checked={user.isAdmin}
                      onChange={() => updateUserRole(user._id, 'admin', !user.isAdmin)}
                    />
                  </td>
                  <td className="border border-gray-300 dark:border-gray-700 px-4 py-2 text-center">
                    <input
                      type="checkbox"
                      checked={user.isModerator}
                      onChange={() => updateUserRole(user._id, 'moderator', !user.isModerator)}
                    />
                  </td>
                  <td className="border border-gray-300 dark:border-gray-700 px-4 py-2 text-center">
                    <input
                      type="checkbox"
                      checked={user.isBanned}
                      onChange={(e) => setBanStatus(user._id, e.target.checked)}
                    />
                  </td>
                  <td className="border border-gray-300 dark:border-gray-700 px-4 py-2">
                    {/* Additional actions like View Profile can be added here */}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
