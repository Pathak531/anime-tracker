import { useState, useEffect } from 'react'
import api from '../../lib/api'

interface SystemSettings {
  siteName: string
  siteDescription: string
  maintenanceMode: boolean
  registrationEnabled: boolean
  emailVerificationRequired: boolean
  maxFileSize: number
  allowedFileTypes: string[]
  bannedWords: string[]
  apiRateLimit: number
  defaultTheme: 'light' | 'dark'
  enablePushNotifications: boolean
  enableEmailNotifications: boolean
  features: { reviews: boolean; polls: boolean; clubs: boolean }
}

export default function SystemSettings() {
  const [settings, setSettings] = useState<SystemSettings | null>(null)
  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const fetchSettings = async () => {
    setLoading(true)
    try {
      const response = await api.get('/admin/settings')
      setSettings(response.data as SystemSettings)
    } catch (err: any) {
      setError('Failed to load settings')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchSettings()
  }, [])

  const handleSave = async () => {
    if (!settings) return
    setSaving(true)
    try {
      setError('')
      setSuccess('')
      await api.put('/admin/settings', settings)
      setSuccess('Settings saved successfully!')
      setTimeout(() => setSuccess(''), 3000) // Clear message after 3 seconds
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to save settings')
    } finally {
      setSaving(false)
    }
  }

  const updateSetting = (key: keyof SystemSettings, value: any) => {
    if (!settings) return
    setSettings({ ...settings, [key]: value })
  }

  if (loading) return <p>Loading settings...</p>
  if (!settings) return <p>No settings available.</p>

  return (
    <div>
      <h2 className="text-xl font-semibold mb-4">System Settings</h2>
      {error && <div className="text-red-600 mb-2">{error}</div>}
      {success && <div className="text-green-600 mb-2">{success}</div>}

      <div className="space-y-6">
        <div className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow">
          <h3 className="text-lg font-semibold mb-4">General Settings</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">Site Name</label>
              <input
                type="text"
                value={settings.siteName}
                onChange={(e) => updateSetting('siteName', e.target.value)}
                className="w-full p-2 border rounded bg-white dark:bg-gray-700 border-gray-300 dark:border-gray-600"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Site Description</label>
              <textarea
                value={settings.siteDescription}
                onChange={(e) => updateSetting('siteDescription', e.target.value)}
                className="w-full p-2 border rounded bg-white dark:bg-gray-700 border-gray-300 dark:border-gray-600"
                rows={3}
              />
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow">
          <h3 className="text-lg font-semibold mb-4">User Management</h3>
          <div className="space-y-3">
            <label className="flex items-center">
              <input
                type="checkbox"
                checked={settings.registrationEnabled}
                onChange={(e) => updateSetting('registrationEnabled', e.target.checked)}
                className="mr-2"
              />
              Enable User Registration
            </label>
            <label className="flex items-center">
              <input
                type="checkbox"
                checked={settings.emailVerificationRequired}
                onChange={(e) => updateSetting('emailVerificationRequired', e.target.checked)}
                className="mr-2"
              />
              Require Email Verification
            </label>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow">
          <h3 className="text-lg font-semibold mb-4">Theme & Notifications</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">Default Theme</label>
              <select
                value={settings.defaultTheme}
                onChange={(e) => updateSetting('defaultTheme', e.target.value)}
                className="w-full p-2 border rounded bg-white dark:bg-gray-700 border-gray-300 dark:border-gray-600"
              >
                <option value="light">Light</option>
                <option value="dark">Dark</option>
              </select>
            </div>
            <div className="space-y-3 pt-6">
              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={settings.enablePushNotifications}
                  onChange={(e) => updateSetting('enablePushNotifications', e.target.checked)}
                  className="mr-2"
                />
                Enable Push Notifications
              </label>
              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={settings.enableEmailNotifications}
                  onChange={(e) => updateSetting('enableEmailNotifications', e.target.checked)}
                  className="mr-2"
                />
                Enable Email Notifications
              </label>
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow">
          <h3 className="text-lg font-semibold mb-4">Feature Toggles</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <label className="flex items-center">
              <input type="checkbox" checked={settings.features?.reviews} onChange={(e) => updateSetting('features', { ...settings.features, reviews: e.target.checked })} className="mr-2" />
              Enable Reviews
            </label>
            <label className="flex items-center">
              <input type="checkbox" checked={settings.features?.polls} onChange={(e) => updateSetting('features', { ...settings.features, polls: e.target.checked })} className="mr-2" />
              Enable Polls
            </label>
            <label className="flex items-center">
              <input type="checkbox" checked={settings.features?.clubs} onChange={(e) => updateSetting('features', { ...settings.features, clubs: e.target.checked })} className="mr-2" />
              Enable Clubs
            </label>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow">
          <h3 className="text-lg font-semibold mb-4">Content & Security</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">Max File Size (MB)</label>
              <input
                type="number"
                value={settings.maxFileSize}
                onChange={(e) => updateSetting('maxFileSize', parseInt(e.target.value))}
                className="w-full p-2 border rounded bg-white dark:bg-gray-700 border-gray-300 dark:border-gray-600"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">API Rate Limit (requests/min)</label>
              <input
                type="number"
                value={settings.apiRateLimit}
                onChange={(e) => updateSetting('apiRateLimit', parseInt(e.target.value))}
                className="w-full p-2 border rounded bg-white dark:bg-gray-700 border-gray-300 dark:border-gray-600"
              />
            </div>
          </div>
          <div className="mt-4">
            <label className="block text-sm font-medium mb-1">Allowed File Types</label>
            <input
              type="text"
              value={settings.allowedFileTypes?.join(', ') ?? ''}
              onChange={(e) => updateSetting('allowedFileTypes', e.target.value.split(',').map(s => s.trim()))}
              className="w-full p-2 border rounded bg-white dark:bg-gray-700 border-gray-300 dark:border-gray-600"
              placeholder="jpg, png, gif, etc."
            />
          </div>
          <div className="mt-4">
            <label className="block text-sm font-medium mb-1">Banned Words</label>
            <textarea
              value={settings.bannedWords?.join(', ') ?? ''}
              onChange={(e) => updateSetting('bannedWords', e.target.value.split(',').map(s => s.trim()))}
              className="w-full p-2 border rounded bg-white dark:bg-gray-700 border-gray-300 dark:border-gray-600"
              rows={3}
              placeholder="Comma separated list of banned words"
            />
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow">
          <h3 className="text-lg font-semibold mb-4">Maintenance</h3>
          <label className="flex items-center">
            <input
              type="checkbox"
              checked={settings.maintenanceMode}
              onChange={(e) => updateSetting('maintenanceMode', e.target.checked)}
              className="mr-2"
            />
            Enable Maintenance Mode
          </label>
          <p className="text-sm text-gray-600 mt-1">When enabled, only admins can access the site.</p>
        </div>

        <div className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow">
          <h3 className="text-lg font-semibold mb-4">Admin Roles & Permissions</h3>
          <p className="text-sm text-gray-600">Assign permissions to other admins or moderators.</p>
          <button className="mt-2 bg-gray-200 text-gray-700 px-4 py-2 rounded hover:bg-gray-300">Manage Roles</button>
        </div>

        <div className="flex justify-end">
          <button
            onClick={handleSave}
            disabled={saving}
            className="bg-blue-500 text-white px-6 py-2 rounded hover:bg-blue-600 disabled:opacity-50"
          >
            {saving ? 'Saving...' : 'Save Settings'}
          </button>
        </div>
      </div>
    </div>
  )
}
