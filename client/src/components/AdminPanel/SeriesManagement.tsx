import { useState, useEffect } from 'react'
import api from '../../lib/api'

type Show = {
  _id: string
  title: string
  description?: string
  genre?: string[]
  tags?: string[]
  releaseYear?: number
  language?: string
  status: string
  episodes?: number
  duration?: number
  createdAt: string
}

export default function SeriesManagement() {
  const [shows, setShows] = useState<Show[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [editingShow, setEditingShow] = useState<Show | null>(null)
  const [newShow, setNewShow] = useState({
    title: '',
    description: '',
    genre: '',
    tags: '',
    releaseYear: '',
    language: '',
    streamingLinks: ''
  })
  const [editForm, setEditForm] = useState({
    title: '',
    description: '',
    genre: '',
    tags: '',
    releaseYear: '',
    language: '',
    streamingLinks: '',
    status: '',
    episodes: '',
    duration: ''
  })
  const [bulkFile, setBulkFile] = useState<File | null>(null)
  // Removed unused state variables to fix TS warnings
  // const [selectedShowForBulk, setSelectedShowForBulk] = useState<Show | null>(null)
  // const [showBulkModal, setShowBulkModal] = useState(false)

  const fetchShows = async () => {
    setLoading(true)
    try {
      const response = await api.get('/admin/shows')
      setShows((response.data as any).shows || [])
    } catch (err: any) {
      setError('Failed to load shows')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchShows()
  }, [])

  const handleAddShow = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      const token = localStorage.getItem('token')
      await api.post('/admin/shows', {
        ...newShow,
        genre: newShow.genre.split(',').map(g => g.trim()),
        tags: newShow.tags.split(',').map(t => t.trim()),
        releaseYear: parseInt(newShow.releaseYear),
        streamingLinks: newShow.streamingLinks.split(',').map(l => l.trim())
      }, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      })
      setShowForm(false)
      setNewShow({
        title: '',
        description: '',
        genre: '',
        tags: '',
        releaseYear: '',
        language: '',
        streamingLinks: ''
      })
      fetchShows()
    } catch (err: any) {
      setError('Failed to add show')
    }
  }

  const handleDeleteShow = async (id: string) => {
    if (!confirm('Are you sure you want to delete this show?')) return
    try {
      const token = localStorage.getItem('token')
      await api.delete(`/admin/shows/${id}`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      })
      fetchShows()
    } catch (err: any) {
      setError('Failed to delete show')
    }
  }

  const handleEditShow = (show: Show) => {
    setEditingShow(show)
    setEditForm({
      title: show.title,
      description: show.description || '',
      genre: show.genre?.join(', ') || '',
      tags: show.tags?.join(', ') || '',
      releaseYear: show.releaseYear?.toString() || '',
      language: show.language || '',
      streamingLinks: '',
      status: show.status,
      episodes: show.episodes?.toString() || '',
      duration: show.duration?.toString() || ''
    })
  }

  const handleUpdateShow = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!editingShow) return

    try {
      const token = localStorage.getItem('token')
      await api.put(`/admin/shows/${editingShow._id}`, {
        title: editForm.title,
        description: editForm.description,
        genre: editForm.genre.split(',').map(g => g.trim()),
        tags: editForm.tags.split(',').map(t => t.trim()),
        releaseYear: editForm.releaseYear ? parseInt(editForm.releaseYear) : undefined,
        language: editForm.language,
        status: editForm.status,
        episodes: editForm.episodes ? parseInt(editForm.episodes) : undefined,
        duration: editForm.duration ? parseInt(editForm.duration) : undefined
      }, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      })
      setEditingShow(null)
      setEditForm({
        title: '',
        description: '',
        genre: '',
        tags: '',
        releaseYear: '',
        language: '',
        streamingLinks: '',
        status: '',
        episodes: '',
        duration: ''
      })
      fetchShows()
    } catch (err: any) {
      setError('Failed to update show')
    }
  }

  const [showManageModal, setShowManageModal] = useState(false)
  const [selectedShowForManage, setSelectedShowForManage] = useState<Show | null>(null)
  const [showSeasons, setShowSeasons] = useState<any[]>([])
  const [showEpisodes, setShowEpisodes] = useState<any[]>([])

  const handleManageSeasons = async (show: Show) => {
    setSelectedShowForManage(show)
    setShowManageModal(true)
    setLoading(true)

    try {
      // Fetch seasons for this show
      const seasonsResponse = await api.get(`/admin/seasons/${show._id}`)
      const seasonsData = seasonsResponse.data as { seasons: any[] }
      setShowSeasons(seasonsData.seasons || [])

      // If there are seasons, fetch episodes for the first season
      if (seasonsData.seasons && seasonsData.seasons.length > 0) {
        const episodesResponse = await api.get(`/admin/episodes/${seasonsData.seasons[0]._id}`)
        const episodesData = episodesResponse.data as { episodes: any[] }
        setShowEpisodes(episodesData.episodes || [])
      } else {
        setShowEpisodes([])
      }
    } catch (err: any) {
      console.error('Failed to fetch seasons/episodes:', err)
      setError('Failed to load seasons and episodes')
      setShowSeasons([])
      setShowEpisodes([])
    } finally {
      setLoading(false)
    }
  }

  const [showAddSeasonModal, setShowAddSeasonModal] = useState(false)
  const [showAddEpisodeModal, setShowAddEpisodeModal] = useState(false)
  const [selectedShowForSeason, setSelectedShowForSeason] = useState<Show | null>(null)
  const [selectedShowForEpisode, setSelectedShowForEpisode] = useState<Show | null>(null)
  const [newSeason, setNewSeason] = useState({
    number: '',
    title: '',
    releaseDate: ''
  })


  const handleAddSeason = (show: Show) => {
    setSelectedShowForSeason(show)
    setNewSeason({
      number: '',
      title: '',
      releaseDate: ''
    })
    setShowAddSeasonModal(true)
  }

  const handleAddEpisode = (show: Show) => {
    setSelectedShowForEpisode(show)
    setShowAddEpisodeModal(true)
  }

  const handleSubmitSeason = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedShowForSeason) return

    try {
      const token = localStorage.getItem('token')
      await api.post('/admin/seasons', {
        showId: selectedShowForSeason._id,
        number: parseInt(newSeason.number),
        title: newSeason.title || undefined,
        releaseDate: newSeason.releaseDate || undefined
      }, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      })

      setShowAddSeasonModal(false)
      setSelectedShowForSeason(null)
      setNewSeason({
        number: '',
        title: '',
        releaseDate: ''
      })

      // Refresh seasons if manage modal is open
      if (selectedShowForManage) {
        handleManageSeasons(selectedShowForManage)
      }

      alert('Season added successfully')
    } catch (err: any) {
      setError('Failed to add season')
    }
  }

  // Removed unused handleSubmitEpisode function to fix TS warning

  const handleBulkImport = (show: Show) => {
    // TODO: Implement bulk import modal/component
    console.log("Bulk import for show:", show._id)
  }

  const handleBulkUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      setBulkFile(file)
    }
  }

  const handleProcessBulkUpload = async () => {
    if (!bulkFile) {
      setError('Please select a file to upload')
      return
    }

    try {
      const formData = new FormData()
      formData.append('file', bulkFile)
      // Add showId - for now, we'll use a placeholder or require user to select a show
      formData.append('showId', 'placeholder-show-id') // TODO: Add show selection

      const token = localStorage.getItem('token')
      await api.post('/admin/bulk-import-episodes', formData, {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'multipart/form-data'
        }
      })

      setBulkFile(null)
      fetchShows()
      alert('Bulk upload processed successfully')
    } catch (err: any) {
      setError('Failed to process bulk upload')
    }
  }

  return (
    <div>
      <h2 className="text-xl font-semibold mb-4">Anime/TV Series Database Management</h2>
      {error && <div className="text-red-600 mb-2">{error}</div>}

      {/* Bulk Update Section */}
      <div className="mb-4">
        <h3 className="text-lg font-semibold mb-2">Bulk Update Tools</h3>
        <input
          type="file"
          accept=".csv, application/vnd.openxmlformats-officedocument.spreadsheetml.sheet, application/vnd.ms-excel"
          onChange={handleBulkUpload}
          className="mb-2"
        />
        <button
          onClick={handleProcessBulkUpload}
          className="bg-yellow-500 text-white px-4 py-2 rounded"
        >
          Process Bulk Upload
        </button>
      </div>

      <div className="mb-4">
        <button
          onClick={() => setShowForm(!showForm)}
          className="bg-blue-500 text-white px-4 py-2 rounded"
        >
          {showForm ? 'Cancel' : 'Add New Show'}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleAddShow} className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow-md border dark:border-gray-600 mb-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input
              type="text"
              placeholder="Title"
              value={newShow.title}
              onChange={(e) => setNewShow({ ...newShow, title: e.target.value })}
              className="p-2 border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400"
              required
            />
            <input
              type="text"
              placeholder="Genre (comma separated)"
              value={newShow.genre}
              onChange={(e) => setNewShow({ ...newShow, genre: e.target.value })}
              className="p-2 border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400"
              required
            />
            <input
              type="number"
              placeholder="Release Year"
              value={newShow.releaseYear}
              onChange={(e) => setNewShow({ ...newShow, releaseYear: e.target.value })}
              className="p-2 border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400"
              required
            />
            <input
              type="text"
              placeholder="Language"
              value={newShow.language}
              onChange={(e) => setNewShow({ ...newShow, language: e.target.value })}
              className="p-2 border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400"
            />
            <input
              type="text"
              placeholder="Tags (comma separated)"
              value={newShow.tags}
              onChange={(e) => setNewShow({ ...newShow, tags: e.target.value })}
              className="p-2 border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400"
            />
            <input
              type="text"
              placeholder="Streaming Links (comma separated)"
              value={newShow.streamingLinks}
              onChange={(e) => setNewShow({ ...newShow, streamingLinks: e.target.value })}
              className="p-2 border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400"
            />
          </div>
          <textarea
            placeholder="Description"
            value={newShow.description}
            onChange={(e) => setNewShow({ ...newShow, description: e.target.value })}
            className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded mt-4 bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400"
            rows={3}
          />
          <button type="submit" className="mt-4 bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded transition-colors">
            Add Show
          </button>
        </form>
      )}

      {editingShow && (
        <form onSubmit={handleUpdateShow} className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow-md border dark:border-gray-600 mb-4">
          <h3 className="text-lg font-semibold mb-4">Edit Show: {editingShow.title}</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input
              type="text"
              placeholder="Title"
              value={editForm.title}
              onChange={(e) => setEditForm({ ...editForm, title: e.target.value })}
              className="p-2 border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400"
              required
            />
            <input
              type="text"
              placeholder="Genre (comma separated)"
              value={editForm.genre}
              onChange={(e) => setEditForm({ ...editForm, genre: e.target.value })}
              className="p-2 border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400"
              required
            />
            <input
              type="number"
              placeholder="Release Year"
              value={editForm.releaseYear}
              onChange={(e) => setEditForm({ ...editForm, releaseYear: e.target.value })}
              className="p-2 border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400"
            />
            <input
              type="text"
              placeholder="Language"
              value={editForm.language}
              onChange={(e) => setEditForm({ ...editForm, language: e.target.value })}
              className="p-2 border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400"
            />
            <input
              type="text"
              placeholder="Tags (comma separated)"
              value={editForm.tags}
              onChange={(e) => setEditForm({ ...editForm, tags: e.target.value })}
              className="p-2 border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400"
            />
            <select
              value={editForm.status}
              onChange={(e) => setEditForm({ ...editForm, status: e.target.value })}
              className="p-2 border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
            >
              <option value="ongoing">Ongoing</option>
              <option value="completed">Completed</option>
              <option value="cancelled">Cancelled</option>
              <option value="upcoming">Upcoming</option>
            </select>
            <input
              type="number"
              placeholder="Episodes"
              value={editForm.episodes}
              onChange={(e) => setEditForm({ ...editForm, episodes: e.target.value })}
              className="p-2 border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400"
            />
            <input
              type="number"
              placeholder="Duration (minutes)"
              value={editForm.duration}
              onChange={(e) => setEditForm({ ...editForm, duration: e.target.value })}
              className="p-2 border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400"
            />
          </div>
          <textarea
            placeholder="Description"
            value={editForm.description}
            onChange={(e) => setEditForm({ ...editForm, description: e.target.value })}
            className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded mt-4 bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400"
            rows={3}
          />
          <div className="mt-4 space-x-2">
            <button type="submit" className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded transition-colors">
              Update Show
            </button>
            <button
              type="button"
              onClick={() => setEditingShow(null)}
              className="bg-gray-500 hover:bg-gray-600 text-white px-4 py-2 rounded transition-colors"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {/* Add Season Modal */}
      {showAddSeasonModal && selectedShowForSeason && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-lg max-w-md w-full mx-4">
            <h3 className="text-lg font-semibold mb-4">Add Season to {selectedShowForSeason.title}</h3>
            <form onSubmit={handleSubmitSeason}>
              <div className="mb-4">
                <label className="block text-sm font-medium mb-2">Season Number</label>
                <input
                  type="number"
                  min="1"
                  value={newSeason.number}
                  onChange={(e) => setNewSeason({ ...newSeason, number: e.target.value })}
                  className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                  required
                />
              </div>
              <div className="mb-4">
                <label className="block text-sm font-medium mb-2">Season Title (Optional)</label>
                <input
                  type="text"
                  value={newSeason.title}
                  onChange={(e) => setNewSeason({ ...newSeason, title: e.target.value })}
                  className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                />
              </div>
              <div className="mb-4">
                <label className="block text-sm font-medium mb-2">Release Date (Optional)</label>
                <input
                  type="date"
                  value={newSeason.releaseDate}
                  onChange={(e) => setNewSeason({ ...newSeason, releaseDate: e.target.value })}
                  className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                />
              </div>
              <div className="flex space-x-2">
                <button
                  type="submit"
                  className="bg-purple-500 hover:bg-purple-600 text-white px-4 py-2 rounded transition-colors"
                >
                  Add Season
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowAddSeasonModal(false)
                    setSelectedShowForSeason(null)
                  }}
                  className="bg-gray-500 hover:bg-gray-600 text-white px-4 py-2 rounded transition-colors"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Episode Modal */}
      {showAddEpisodeModal && selectedShowForEpisode && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-lg max-w-md w-full mx-4">
            <h3 className="text-lg font-semibold mb-4">Add Episode to {selectedShowForEpisode.title}</h3>
            <form onSubmit={(e) => {
              e.preventDefault()
              console.log("Episode form submitted")
              setShowAddEpisodeModal(false)
              setSelectedShowForEpisode(null)
            }}>
              <div className="mb-4">
                <label className="block text-sm font-medium mb-2">Season Number</label>
                <input
                  type="number"
                  min="1"
                  className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                  required
                />
              </div>
              <div className="mb-4">
                <label className="block text-sm font-medium mb-2">Episode Number</label>
                <input
                  type="number"
                  min="1"
                  className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                  required
                />
              </div>
              <div className="mb-4">
                <label className="block text-sm font-medium mb-2">Episode Title</label>
                <input
                  type="text"
                  className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                  required
                />
              </div>
              <div className="mb-4">
                <label className="block text-sm font-medium mb-2">Air Date (Optional)</label>
                <input
                  type="date"
                  className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                />
              </div>
              <div className="mb-4">
                <label className="block text-sm font-medium mb-2">Duration (minutes)</label>
                <input
                  type="number"
                  min="1"
                  className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                />
              </div>
              <div className="flex space-x-2">
                <button
                  type="submit"
                  className="bg-indigo-500 hover:bg-indigo-600 text-white px-4 py-2 rounded transition-colors"
                >
                  Add Episode
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowAddEpisodeModal(false)
                    setSelectedShowForEpisode(null)
                  }}
                  className="bg-gray-500 hover:bg-gray-600 text-white px-4 py-2 rounded transition-colors"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Manage Show Modal */}
      {showManageModal && selectedShowForManage && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-lg max-w-6xl w-full mx-4 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-2xl font-semibold">Manage: {selectedShowForManage.title}</h3>
              <button
                onClick={() => {
                  setShowManageModal(false)
                  setSelectedShowForManage(null)
                }}
                className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 text-2xl"
              >
                ×
              </button>
            </div>

            {/* Show Overview */}
            <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg mb-6">
              <h4 className="text-lg font-semibold mb-3">Show Overview</h4>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <span className="font-medium">Genre:</span> {selectedShowForManage.genre?.join(', ') || 'N/A'}
                </div>
                <div>
                  <span className="font-medium">Status:</span> {selectedShowForManage.status}
                </div>
                <div>
                  <span className="font-medium">Release Year:</span> {selectedShowForManage.releaseYear || 'N/A'}
                </div>
                <div>
                  <span className="font-medium">Language:</span> {selectedShowForManage.language || 'N/A'}
                </div>
                <div>
                  <span className="font-medium">Total Episodes:</span> {selectedShowForManage.episodes || 'N/A'}
                </div>
                <div>
                  <span className="font-medium">Duration:</span> {selectedShowForManage.duration ? `${selectedShowForManage.duration} min` : 'N/A'}
                </div>
              </div>
              {selectedShowForManage.description && (
                <div className="mt-4">
                  <span className="font-medium">Description:</span>
                  <p className="mt-1 text-gray-700 dark:text-gray-300">{selectedShowForManage.description}</p>
                </div>
              )}
            </div>

            {/* Seasons Section */}
            <div className="mb-6">
              <div className="flex justify-between items-center mb-4">
                <h4 className="text-lg font-semibold">Seasons</h4>
                <button
                  onClick={() => handleAddSeason(selectedShowForManage)}
                  className="bg-purple-500 hover:bg-purple-600 text-white px-4 py-2 rounded transition-colors"
                >
                  Add Season
                </button>
              </div>
              <div className="overflow-x-auto">
                <table className="min-w-full bg-white dark:bg-gray-800 rounded-lg shadow border">
                  <thead>
                    <tr>
                      <th className="px-4 py-2 border-b">Season #</th>
                      <th className="px-4 py-2 border-b">Title</th>
                      <th className="px-4 py-2 border-b">Episodes</th>
                      <th className="px-4 py-2 border-b">Release Date</th>
                      <th className="px-4 py-2 border-b">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {showSeasons.map(season => (
                      <tr key={season.id} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                        <td className="border px-4 py-2">{season.number}</td>
                        <td className="border px-4 py-2">{season.title}</td>
                        <td className="border px-4 py-2">{season.episodes}</td>
                        <td className="border px-4 py-2">{new Date(season.releaseDate).toLocaleDateString()}</td>
                        <td className="border px-4 py-2 space-x-2">
                          <button className="px-3 py-1 rounded text-sm bg-blue-500 hover:bg-blue-600 text-white transition-colors">
                            Edit
                          </button>
                          <button className="px-3 py-1 rounded text-sm bg-red-500 hover:bg-red-600 text-white transition-colors">
                            Delete
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Episodes Section */}
            <div className="mb-6">
              <div className="flex justify-between items-center mb-4">
                <h4 className="text-lg font-semibold">Episodes</h4>
                <button
                  onClick={() => handleAddEpisode(selectedShowForManage)}
                  className="bg-indigo-500 hover:bg-indigo-600 text-white px-4 py-2 rounded transition-colors"
                >
                  Add Episode
                </button>
              </div>
              <div className="overflow-x-auto">
                <table className="min-w-full bg-white dark:bg-gray-800 rounded-lg shadow border">
                  <thead>
                    <tr>
                      <th className="px-4 py-2 border-b">S#</th>
                      <th className="px-4 py-2 border-b">E#</th>
                      <th className="px-4 py-2 border-b">Title</th>
                      <th className="px-4 py-2 border-b">Air Date</th>
                      <th className="px-4 py-2 border-b">Duration</th>
                      <th className="px-4 py-2 border-b">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {showEpisodes.map(episode => (
                      <tr key={episode.id} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                        <td className="border px-4 py-2">{episode.season}</td>
                        <td className="border px-4 py-2">{episode.number}</td>
                        <td className="border px-4 py-2">{episode.title}</td>
                        <td className="border px-4 py-2">{new Date(episode.airDate).toLocaleDateString()}</td>
                        <td className="border px-4 py-2">{episode.duration} min</td>
                        <td className="border px-4 py-2 space-x-2">
                          <button className="px-3 py-1 rounded text-sm bg-blue-500 hover:bg-blue-600 text-white transition-colors">
                            Edit
                          </button>
                          <button className="px-3 py-1 rounded text-sm bg-red-500 hover:bg-red-600 text-white transition-colors">
                            Delete
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="flex justify-end space-x-2">
              <button
                onClick={() => handleEditShow(selectedShowForManage)}
                className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded transition-colors"
              >
                Edit Show Details
              </button>
              <button
                onClick={() => {
                  setShowManageModal(false)
                  setSelectedShowForManage(null)
                }}
                className="bg-gray-500 hover:bg-gray-600 text-white px-4 py-2 rounded transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {loading ? (
        <p>Loading shows...</p>
      ) : shows.length === 0 ? (
        <p>No shows found.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="min-w-full bg-white dark:bg-gray-800 rounded-lg shadow">
            <thead>
              <tr>
                <th className="px-4 py-2 border-b">Title</th>
                <th className="px-4 py-2 border-b">Genre</th>
                <th className="px-4 py-2 border-b">Status</th>
                <th className="px-4 py-2 border-b">Episodes</th>
                <th className="px-4 py-2 border-b">Created</th>
                <th className="px-4 py-2 border-b">Actions</th>
              </tr>
            </thead>
            <tbody>
              {shows.map(show => (
                <tr key={show._id} className="hover:bg-gray-100 dark:hover:bg-gray-700">
                  <td className="border px-4 py-2">{show.title}</td>
                  <td className="border px-4 py-2">{show.genre && show.genre.length > 0 ? show.genre.join(', ') : 'N/A'}</td>
                  <td className="border px-4 py-2">{show.status}</td>
                  <td className="border px-4 py-2">{show.episodes || 'N/A'}</td>
                  <td className="border px-4 py-2">{new Date(show.createdAt).toLocaleDateString()}</td>
                  <td className="border px-4 py-2 space-x-2">
                    <button
                      onClick={() => handleEditShow(show)}
                      className="px-3 py-1 rounded text-sm bg-blue-500 hover:bg-blue-600 text-white transition-colors"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleManageSeasons(show)}
                      className="px-3 py-1 rounded text-sm bg-green-500 hover:bg-green-600 text-white transition-colors"
                    >
                      Seasons
                    </button>
                    <button
                      onClick={() => handleBulkImport(show)}
                      className="px-3 py-1 rounded text-sm bg-purple-500 hover:bg-purple-600 text-white transition-colors"
                    >
                      Import
                    </button>
                    <button
                      onClick={() => handleDeleteShow(show._id)}
                      className="px-3 py-1 rounded text-sm bg-red-500 hover:bg-red-600 text-white transition-colors"
                    >
                      Delete
                    </button>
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
