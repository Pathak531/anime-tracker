import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { useUserBehavior } from '../hooks/useRecommendations'
import api from '../utils/api'
import { Save, Loader2, Star, TrendingUp, ThumbsUp, Eye, Copy } from 'lucide-react'

interface UserPreferences {
  favoriteGenres?: string[]
  avoidGenres?: string[]
  mediaTypes?: ('movie' | 'tv')[]
  language?: string
}

const GENRES = [
  'Action', 'Adventure', 'Animation', 'Comedy', 'Crime', 'Documentary',
  'Drama', 'Family', 'Fantasy', 'History', 'Horror', 'Music', 'Mystery',
  'Romance', 'Science Fiction', 'TV Movie', 'Thriller', 'War', 'Western'
]

const LANGUAGES = [
  { code: 'en', name: 'English' },
  { code: 'ja', name: 'Japanese' },
  { code: 'ko', name: 'Korean' },
  { code: 'zh', name: 'Chinese' },
  { code: 'es', name: 'Spanish' },
  { code: 'fr', name: 'French' },
  { code: 'de', name: 'German' },
  { code: 'it', name: 'Italian' },
  { code: 'hi', name: 'Hindi' },
  { code: 'pt', name: 'Portuguese' }
]

export default function Profile() {
  const { user } = useAuth()
  const { data: userBehavior, isLoading: behaviorLoading } = useUserBehavior({ enabled: !!user })
  const [preferences, setPreferences] = useState<UserPreferences>({})
  const [isPublic, setIsPublic] = useState(user?.isWatchlistPublic || false)
  const [isSaving, setIsSaving] = useState(false)
  const [message, setMessage] = useState('')

  useEffect(() => {
    if (user?.preferences) {
      setPreferences(user.preferences)
      setIsPublic(user.isWatchlistPublic || false)
    }
  }, [user])

  const handleSavePreferences = async () => {
    if (!user) return

    try {
      setIsSaving(true)
      setMessage('')

      await api.put('/auth/me', { preferences })

      setMessage('Preferences saved successfully!')
      setTimeout(() => setMessage(''), 3000)
    } catch (error: any) {
      setMessage(error.response?.data?.message || 'Failed to save preferences')
    } finally {
      setIsSaving(false)
    }
  }

  const handleTogglePublic = async () => {
    try {
      setIsSaving(true);
      const newPublicStatus = !isPublic;
      await api.put('/auth/me', { isWatchlistPublic: newPublicStatus });
      setIsPublic(newPublicStatus);
      setMessage('Privacy setting updated!');
      setTimeout(() => setMessage(''), 3000);
    } catch (error) {
      setMessage('Failed to update privacy setting.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleCopyPublicLink = () => {
    const link = `${window.location.origin}/watchlist/${user?.username}`;
    navigator.clipboard.writeText(link);
    setMessage('Public link copied to clipboard!');
    setTimeout(() => setMessage(''), 3000);
  };

  const toggleGenre = (genre: string, type: 'favorite' | 'avoid') => {
    setPreferences(prev => {
      const current = prev[type === 'favorite' ? 'favoriteGenres' : 'avoidGenres'] || []
      const updated = current.includes(genre)
        ? current.filter(g => g !== genre)
        : [...current, genre]

      return {
        ...prev,
        [type === 'favorite' ? 'favoriteGenres' : 'avoidGenres']: updated
      }
    })
  }

  const toggleMediaType = (mediaType: 'movie' | 'tv') => {
    setPreferences(prev => {
      const current = prev.mediaTypes || []
      const updated = current.includes(mediaType)
        ? current.filter(t => t !== mediaType)
        : [...current, mediaType]

      return {
        ...prev,
        mediaTypes: updated
      }
    })
  }

  return (
    <div className="space-y-6">
      {/* Profile Header */}
      <div className="card">
        <div className="card-header">
          <h1 className="card-title">My Profile</h1>
          <p className="card-description">
            Manage your account settings and preferences
          </p>
        </div>
        <div className="card-content">
          <div className="flex items-center space-x-4">
            <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center">
              <span className="text-2xl font-bold text-primary">
                {user?.username?.charAt(0).toUpperCase()}
              </span>
            </div>
            <div>
              <h2 className="text-xl font-semibold">{user?.username}</h2>
              <p className="text-muted-foreground">{user?.email}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Watchlist Privacy Settings */}
      <div className="card">
        <div className="card-header">
          <h2 className="card-title">Watchlist Privacy</h2>
          <p className="card-description">
            Control who can see your watchlist.
          </p>
        </div>
        <div className="card-content">
          <div className="flex items-center justify-between p-4 bg-muted/50 rounded-lg">
            <div>
              <h3 className="font-medium">Public Watchlist</h3>
              <p className="text-sm text-muted-foreground">
                Allow anyone to view your watchlist via a public link.
              </p>
            </div>
            <button
              role="switch"
              aria-checked={isPublic}
              onClick={handleTogglePublic}
              className={`${isPublic ? 'bg-primary' : 'bg-muted'} relative inline-flex h-6 w-11 items-center rounded-full transition-colors`}
            >
              <span className={`${isPublic ? 'translate-x-6' : 'translate-x-1'} inline-block h-4 w-4 transform rounded-full bg-white transition-transform`} />
            </button>
          </div>
          {isPublic && (
            <div className="mt-4 p-3 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg flex items-center justify-between">
              <p className="text-sm text-blue-800 dark:text-blue-300">
                Your public watchlist is available at: <Link to={`/watchlist/${user?.username}`} className="font-semibold underline hover:text-blue-600">/watchlist/{user?.username}</Link>
              </p>
              <button onClick={handleCopyPublicLink} className="btn-outline text-sm flex items-center gap-2">
                <Copy className="w-4 h-4" />
                Copy Link
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Preferences */}
      <div className="card">
        <div className="card-header">
          <h2 className="card-title">Recommendation Preferences</h2>
          <p className="card-description">
            Customize your recommendations by setting your favorite genres and preferences
          </p>
        </div>
        <div className="card-content space-y-6">
          {/* Media Types */}
          <div>
            <label className="block text-sm font-medium mb-3">Preferred Content Types</label>
            <div className="flex gap-4">
              {(['movie', 'tv'] as const).map(type => (
                <label key={type} className="flex items-center space-x-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={preferences.mediaTypes?.includes(type) || false}
                    onChange={() => toggleMediaType(type)}
                    className="rounded border-border"
                  />
                  <span className="capitalize">{type === 'tv' ? 'TV Series' : 'Movies'}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Language */}
          <div>
            <label className="block text-sm font-medium mb-3">Preferred Language</label>
            <select
              value={preferences.language || ''}
              onChange={(e) => setPreferences(prev => ({ ...prev, language: e.target.value || undefined }))}
              className="input"
            >
              <option value="">Any Language</option>
              {LANGUAGES.map(lang => (
                <option key={lang.code} value={lang.code}>{lang.name}</option>
              ))}
            </select>
          </div>

          {/* Favorite Genres */}
          <div>
            <label className="block text-sm font-medium mb-3">Favorite Genres</label>
            <div className="flex flex-wrap gap-2">
              {GENRES.map(genre => (
                <button
                  key={genre}
                  onClick={() => toggleGenre(genre, 'favorite')}
                  className={`px-3 py-1 rounded-full text-sm border transition-colors ${
                    preferences.favoriteGenres?.includes(genre)
                      ? 'bg-primary text-primary-foreground border-primary'
                      : 'bg-background text-foreground border-border hover:border-primary'
                  }`}
                >
                  {genre}
                </button>
              ))}
            </div>
          </div>

          {/* Avoid Genres */}
          <div>
            <label className="block text-sm font-medium mb-3">Genres to Avoid</label>
            <div className="flex flex-wrap gap-2">
              {GENRES.map(genre => (
                <button
                  key={genre}
                  onClick={() => toggleGenre(genre, 'avoid')}
                  className={`px-3 py-1 rounded-full text-sm border transition-colors ${
                    preferences.avoidGenres?.includes(genre)
                      ? 'bg-red-500 text-white border-red-500'
                      : 'bg-background text-foreground border-border hover:border-red-500'
                  }`}
                >
                  {genre}
                </button>
              ))}
            </div>
          </div>

          {/* Save Button */}
          <div className="flex items-center justify-between pt-4 border-t">
            {message && (
              <p className={`text-sm ${message.includes('success') ? 'text-green-600' : 'text-red-600'}`}>
                {message}
              </p>
            )}
            <button
              onClick={handleSavePreferences}
              disabled={isSaving}
              className="btn-primary flex items-center gap-2 ml-auto"
            >
              {isSaving && <Loader2 className="w-4 h-4 animate-spin" />}
              <Save className="w-4 h-4" />
              Save Preferences
            </button>
          </div>
        </div>
      </div>

      {/* Recommendation Insights */}
      <div className="card">
        <div className="card-header">
          <h2 className="card-title">Recommendation Insights</h2>
          <p className="card-description">
            How your activity influences your recommendations
          </p>
        </div>
        <div className="card-content">
          {behaviorLoading ? (
            <div className="flex justify-center py-8">
              <Loader2 className="w-6 h-6 animate-spin" />
            </div>
          ) : userBehavior?.data ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="text-center p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                <div className="flex items-center justify-center mb-2">
                  <Star className="w-5 h-5 text-blue-600 mr-2" />
                  <span className="text-2xl font-bold text-blue-600">
                    {userBehavior.data.ratings.length}
                  </span>
                </div>
                <p className="text-sm text-muted-foreground">Rated Shows</p>
                <p className="text-xs text-muted-foreground mt-1">
                  Helps refine recommendations
                </p>
              </div>
              <div className="text-center p-4 bg-green-50 dark:bg-green-900/20 rounded-lg">
                <div className="flex items-center justify-center mb-2">
                  <ThumbsUp className="w-5 h-5 text-green-600 mr-2" />
                  <span className="text-2xl font-bold text-green-600">
                    {userBehavior.data.reviews.length}
                  </span>
                </div>
                <p className="text-sm text-muted-foreground">Reviews Written</p>
                <p className="text-xs text-muted-foreground mt-1">
                  Improves personalization
                </p>
              </div>
              <div className="text-center p-4 bg-purple-50 dark:bg-purple-900/20 rounded-lg">
                <div className="flex items-center justify-center mb-2">
                  <Eye className="w-5 h-5 text-purple-600 mr-2" />
                  <span className="text-2xl font-bold text-purple-600">
                    {userBehavior.data.watchlist.length}
                  </span>
                </div>
                <p className="text-sm text-muted-foreground">Watchlist Items</p>
                <p className="text-xs text-muted-foreground mt-1">
                  Excludes from recommendations
                </p>
              </div>
            </div>
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              <TrendingUp className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <p>Start rating and reviewing shows to improve your recommendations!</p>
            </div>
          )}
        </div>
      </div>

      {/* Stats */}
      <div className="card">
        <div className="card-header">
          <h2 className="card-title">Your Status</h2>
          <p className="card-description">
            Your activity summary
          </p>
        </div>
        <div className="card-content">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="text-center p-4 bg-muted/50 rounded-lg">
              <div className="text-2xl font-bold text-primary">
                {userBehavior?.data?.watchlist.length || 0}
              </div>
              <p className="text-sm text-muted-foreground">Shows in Watchlist</p>
            </div>
            <div className="text-center p-4 bg-muted/50 rounded-lg">
              <div className="text-2xl font-bold text-primary">
                {userBehavior?.data?.reviews.length || 0}
              </div>
              <p className="text-sm text-muted-foreground">Reviews Written</p>
            </div>
            <div className="text-center p-4 bg-muted/50 rounded-lg">
              <div className="text-2xl font-bold text-primary">
                {userBehavior?.data?.ratings.length || 0}
              </div>
              <p className="text-sm text-muted-foreground">Shows Rated</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
