import { useState } from 'react'
import { useAuth } from '../../hooks/useAuth'
import api from '../../lib/api'
import {
  Plus,
  X,
  Loader2,
  Calendar,
  Users,
  EyeOff
} from 'lucide-react'

interface PollFormProps {
  clubId: string
  onPollCreated?: () => void
  onCancel?: () => void
}

interface PollOption {
  text: string
  id: string
}

export default function PollForm({ clubId, onPollCreated, onCancel }: PollFormProps) {
  const { user } = useAuth()
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    type: 'general' as 'episode' | 'character' | 'storyline' | 'general',
    isAnonymous: false,
    allowMultipleVotes: false,
    expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().slice(0, 16) // Default to 1 week from now
  })

  const [options, setOptions] = useState<PollOption[]>([
    { text: '', id: '1' },
    { text: '', id: '2' }
  ])

  const handleAddOption = () => {
    const newId = (options.length + 1).toString()
    setOptions([...options, { text: '', id: newId }])
  }

  const handleRemoveOption = (id: string) => {
    if (options.length > 2) {
      setOptions(options.filter(option => option.id !== id))
    }
  }

  const handleOptionChange = (id: string, text: string) => {
    setOptions(options.map(option =>
      option.id === id ? { ...option, text } : option
    ))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!user) return

    // Validation
    if (!formData.title.trim()) {
      setError('Poll title is required')
      return
    }

    const validOptions = options.filter(option => option.text.trim())
    if (validOptions.length < 2) {
      setError('At least 2 options are required')
      return
    }

    try {
      setIsLoading(true)
      setError('')

      const pollData = {
        title: formData.title,
        description: formData.description,
        type: formData.type,
        club: clubId, // Backend expects 'club', not 'clubId'
        options: validOptions.map(option => option.text.trim()), // Backend expects array of strings
        isAnonymous: formData.isAnonymous,
        allowMultipleVotes: formData.allowMultipleVotes,
        expiresAt: formData.expiresAt ? new Date(formData.expiresAt).toISOString() : null
      }

      await api.post('/polls', pollData)

      if (onPollCreated) {
        onPollCreated()
      }

      // Reset form
      setFormData({
        title: '',
        description: '',
        type: 'general',
        isAnonymous: false,
        allowMultipleVotes: false,
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().slice(0, 16)
      })
      setOptions([
        { text: '', id: '1' },
        { text: '', id: '2' }
      ])

    } catch (err: unknown) {
      const error = err as { response?: { data?: { message?: string } } }
      setError(error.response?.data?.message || 'Failed to create poll')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="card">
      <div className="card-header">
        <h3 className="card-title">Create New Poll</h3>
        <p className="card-description">
          Engage your club members with a poll
        </p>
      </div>

      <form onSubmit={handleSubmit} className="card-content space-y-6">
        {/* Error Message */}
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
            {error}
          </div>
        )}

        {/* Title */}
        <div>
          <label className="block text-sm font-medium text-foreground mb-2">
            Poll Title *
          </label>
          <input
            type="text"
            value={formData.title}
            onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
            placeholder="What's your poll about?"
            className="input w-full"
            required
            maxLength={200}
          />
        </div>

        {/* Description */}
        <div>
          <label className="block text-sm font-medium text-foreground mb-2">
            Description (Optional)
          </label>
          <textarea
            value={formData.description}
            onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
            placeholder="Add more context to your poll..."
            rows={3}
            className="input w-full resize-none"
            maxLength={1000}
          />
        </div>

        {/* Type */}
        <div>
          <label className="block text-sm font-medium text-foreground mb-2">
            Poll Type
          </label>
          <select
            value={formData.type}
            onChange={(e) => setFormData(prev => ({ ...prev, type: e.target.value as 'episode' | 'character' | 'storyline' | 'general' }))}
            className="input w-full"
          >
            <option value="general">General</option>
            <option value="episode">Episode</option>
            <option value="character">Character</option>
            <option value="storyline">Storyline</option>
          </select>
        </div>

        {/* Options */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="block text-sm font-medium text-foreground">
              Options *
            </label>
            <button
              type="button"
              onClick={handleAddOption}
              className="text-sm text-primary hover:text-primary/80 flex items-center gap-1"
            >
              <Plus className="w-4 h-4" />
              Add Option
            </button>
          </div>

          <div className="space-y-2">
            {options.map((option, index) => (
              <div key={option.id} className="flex items-center gap-2">
                <input
                  type="text"
                  value={option.text}
                  onChange={(e) => handleOptionChange(option.id, e.target.value)}
                  placeholder={`Option ${index + 1}`}
                  className="input flex-1"
                  maxLength={200}
                />
                {options.length > 2 && (
                  <button
                    type="button"
                    onClick={() => handleRemoveOption(option.id)}
                    className="text-red-500 hover:text-red-700 p-1"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Settings */}
        <div className="space-y-4">
          <div className="flex items-center">
            <input
              type="checkbox"
              id="anonymous"
              checked={formData.isAnonymous}
              onChange={(e) => setFormData(prev => ({ ...prev, isAnonymous: e.target.checked }))}
              className="h-4 w-4 text-primary focus:ring-primary border-border rounded"
            />
            <label htmlFor="anonymous" className="ml-2 block text-sm text-muted-foreground flex items-center gap-2">
              <EyeOff className="w-4 h-4" />
              Anonymous voting (voters' identities will be hidden)
            </label>
          </div>

          <div className="flex items-center">
            <input
              type="checkbox"
              id="multiple-votes"
              checked={formData.allowMultipleVotes}
              onChange={(e) => setFormData(prev => ({ ...prev, allowMultipleVotes: e.target.checked }))}
              className="h-4 w-4 text-primary focus:ring-primary border-border rounded"
            />
            <label htmlFor="multiple-votes" className="ml-2 block text-sm text-muted-foreground flex items-center gap-2">
              <Users className="w-4 h-4" />
              Allow multiple votes per person
            </label>
          </div>
        </div>

        {/* Expiration */}
        <div>
          <label className="block text-sm font-medium text-foreground mb-2 flex items-center gap-2">
            <Calendar className="w-4 h-4" />
            Expiration Date (Optional)
          </label>
          <div className="relative max-w-sm">
            <div className="absolute inset-y-0 start-0 flex items-center ps-3 pointer-events-none">
              <svg className="w-4 h-4 text-gray-500 dark:text-gray-400" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill="currentColor" viewBox="0 0 20 20">
                <path d="M20 4a2 2 0 0 0-2-2h-2V1a1 1 0 0 0-2 0v1h-3V1a1 1 0 0 0-2 0v1H6V1a1 1 0 0 0-2 0v1H2a2 2 0 0 0-2 2v2h20V4ZM0 18a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V8H0v10Zm5-8h10a1 1 0 0 1 0 2H5a1 1 0 0 1 0-2Z"/>
              </svg>
            </div>
            <input
              type="datetime-local"
              value={formData.expiresAt}
              onChange={(e) => setFormData(prev => ({ ...prev, expiresAt: e.target.value }))}
              className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full ps-10 p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-blue-500 dark:focus:border-blue-500"
              min={new Date().toISOString().slice(0, 16)}
              max={new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString().slice(0, 16)} // max 1 year from now
            />
          </div>
          <p className="text-xs text-muted-foreground mt-1">
            Leave empty for no expiration
          </p>
        </div>

        {/* Actions */}
        <div className="flex gap-3 pt-4 border-t border-border">
          <button
            type="submit"
            disabled={isLoading}
            className="btn-primary flex-1 disabled:opacity-50"
          >
            {isLoading ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Creating Poll...
              </>
            ) : (
              'Create Poll'
            )}
          </button>
          {onCancel && (
            <button
              type="button"
              onClick={onCancel}
              className="btn-outline"
            >
              Cancel
            </button>
          )}
        </div>
      </form>
    </div>
  )
}
