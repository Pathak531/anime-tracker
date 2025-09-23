import { useState, useEffect } from 'react'
import api from '../../lib/api'

type Announcement = {
  _id: string
  title: string
  content: string
  type: 'info' | 'warning' | 'success' | 'error'
  isActive: boolean
  createdAt: string
  expiresAt?: string
}

export default function Announcements() {
  const [announcements, setAnnouncements] = useState<Announcement[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [editingAnnouncement, setEditingAnnouncement] = useState<Announcement | null>(null)
  const [formData, setFormData] = useState({
    title: '',
    content: '',
    type: 'info' as Announcement['type'],
    isActive: true,
    expiresAt: ''
  })

  const fetchAnnouncements = async () => {
    setLoading(true)
    try {
      const response = await api.get('/admin/announcements')
      setAnnouncements((response.data as any).announcements || [])
    } catch (err: any) {
      setError('Failed to load announcements')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchAnnouncements()
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      const data = {
        ...formData,
        expiresAt: formData.expiresAt ? new Date(formData.expiresAt).toISOString() : undefined
      }

      if (editingAnnouncement) {
        await api.put(`/admin/announcements/${editingAnnouncement._id}`, data)
      } else {
        await api.post('/admin/announcements', data)
      }

      setShowForm(false)
      setEditingAnnouncement(null)
      setFormData({
        title: '',
        content: '',
        type: 'info',
        isActive: true,
        expiresAt: ''
      })
      fetchAnnouncements()
    } catch (err: any) {
      setError('Failed to save announcement')
    }
  }

  const handleEdit = (announcement: Announcement) => {
    setEditingAnnouncement(announcement)
    setFormData({
      title: announcement.title,
      content: announcement.content,
      type: announcement.type,
      isActive: announcement.isActive,
      expiresAt: announcement.expiresAt ? new Date(announcement.expiresAt).toISOString().split('T')[0] : ''
    })
    setShowForm(true)
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this announcement?')) return
    try {
      await api.delete(`/admin/announcements/${id}`)
      fetchAnnouncements()
    } catch (err: any) {
      setError('Failed to delete announcement')
    }
  }

  const handleToggleActive = async (id: string, isActive: boolean) => {
    try {
      await api.put(`/admin/announcements/${id}`, { isActive })
      fetchAnnouncements()
    } catch (err: any) {
      setError('Failed to update announcement')
    }
  }

  const typeColors = {
    info: 'bg-blue-100 text-blue-800',
    warning: 'bg-yellow-100 text-yellow-800',
    success: 'bg-green-100 text-green-800',
    error: 'bg-red-100 text-red-800'
  }

  return (
    <div>
      <h2 className="text-xl font-semibold mb-4">Announcements Management</h2>
      {error && <div className="text-red-600 mb-2">{error}</div>}

      <div className="mb-4">
        <button
          onClick={() => {
            setShowForm(!showForm)
            setEditingAnnouncement(null)
            setFormData({
              title: '',
              content: '',
              type: 'info',
              isActive: true,
              expiresAt: ''
            })
          }}
          className="bg-blue-500 text-white px-4 py-2 rounded"
        >
          {showForm ? 'Cancel' : 'Create New Announcement'}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="bg-gray-100 dark:bg-gray-700 p-4 rounded mb-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">Title</label>
              <input
                type="text"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                className="w-full p-2 border rounded bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-600"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Type</label>
              <select
                value={formData.type}
                onChange={(e) => setFormData({ ...formData, type: e.target.value as Announcement['type'] })}
                className="w-full p-2 border rounded bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-600"
              >
                <option value="info">Info</option>
                <option value="warning">Warning</option>
                <option value="success">Success</option>
                <option value="error">Error</option>
              </select>
            </div>
          </div>
          <div className="mt-4">
            <label className="block text-sm font-medium mb-1">Content</label>
            <textarea
              value={formData.content}
              onChange={(e) => setFormData({ ...formData, content: e.target.value })}
              className="w-full p-2 border rounded bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-600"
              rows={4}
              required
            />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
            <div>
              <label className="block text-sm font-medium mb-1">Expires At (optional)</label>
              <input
                type="date"
                value={formData.expiresAt}
                onChange={(e) => setFormData({ ...formData, expiresAt: e.target.value })}
                className="w-full p-2 border rounded bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-600"
              />
            </div>
            <div className="flex items-center">
              <input
                type="checkbox"
                checked={formData.isActive}
                onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                className="mr-2"
              />
              <label className="text-sm font-medium">Active</label>
            </div>
          </div>
          <button type="submit" className="mt-4 bg-green-500 text-white px-4 py-2 rounded">
            {editingAnnouncement ? 'Update' : 'Create'} Announcement
          </button>
        </form>
      )}

      {loading ? (
        <p>Loading announcements...</p>
      ) : announcements.length === 0 ? (
        <p>No announcements found.</p>
      ) : (
        <div className="space-y-4">
          {announcements.map(announcement => (
            <div key={announcement._id} className="border rounded-lg p-4">
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <h3 className="text-lg font-semibold">{announcement.title}</h3>
                    <span className={`px-2 py-1 rounded text-xs ${typeColors[announcement.type]}`}>
                      {announcement.type}
                    </span>
                    {announcement.isActive ? (
                      <span className="px-2 py-1 rounded text-xs bg-green-100 text-green-800">Active</span>
                    ) : (
                      <span className="px-2 py-1 rounded text-xs bg-gray-100 text-gray-800">Inactive</span>
                    )}
                  </div>
                  <p className="text-gray-700 dark:text-gray-300 mb-2">{announcement.content}</p>
                  <p className="text-sm text-gray-600">
                    Created: {new Date(announcement.createdAt).toLocaleDateString()}
                    {announcement.expiresAt && ` • Expires: ${new Date(announcement.expiresAt).toLocaleDateString()}`}
                  </p>
                </div>
                <div className="flex space-x-2 ml-4">
                  <button
                    onClick={() => handleToggleActive(announcement._id, !announcement.isActive)}
                    className={`px-3 py-1 rounded text-sm ${
                      announcement.isActive ? 'bg-red-500 text-white' : 'bg-green-500 text-white'
                    }`}
                  >
                    {announcement.isActive ? 'Deactivate' : 'Activate'}
                  </button>
                  <button
                    onClick={() => handleEdit(announcement)}
                    className="px-3 py-1 rounded text-sm bg-blue-500 text-white"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDelete(announcement._id)}
                    className="px-3 py-1 rounded text-sm bg-red-500 text-white"
                  >
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
