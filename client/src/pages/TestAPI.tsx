import { useState } from 'react'
import { useAuth } from '../hooks/useAuth'
import { useShows, useWatchlistStats } from '../hooks'
import { authApi, showsApi, watchlistApi } from '../utils'

export default function TestAPI() {
  const { user, isAuthenticated } = useAuth()
  const [testResults, setTestResults] = useState<any>({})
  const [isLoading, setIsLoading] = useState(false)

  const { data: popularShows } = useShows({ limit: 5 })
  const { data: watchlistStats } = useWatchlistStats()

  const runTests = async () => {
    setIsLoading(true)
    const results: any = {}

    try {
      // Test 1: Check if user is authenticated
      results.auth = {
        isAuthenticated,
        user: user ? 'User logged in' : 'No user'
      }

      // Test 2: Test shows API
      try {
        const showsResponse = await showsApi.getPopularShows(3)
        results.shows = {
          success: showsResponse.success,
          count: showsResponse.data?.length || 0
        }
      } catch (error: any) {
        results.shows = {
          success: false,
          error: error.message
        }
      }

      // Test 3: Test watchlist API (if authenticated)
      if (isAuthenticated) {
        try {
          const watchlistResponse = await watchlistApi.getWatchlistStats()
          results.watchlist = {
            success: watchlistResponse.success,
            stats: watchlistResponse.data
          }
        } catch (error: any) {
          results.watchlist = {
            success: false,
            error: error.message
          }
        }
      } else {
        results.watchlist = {
          success: false,
          error: 'User not authenticated'
        }
      }

      // Test 4: Test current user API (if authenticated)
      if (isAuthenticated) {
        try {
          const userResponse = await authApi.getCurrentUser()
          results.currentUser = {
            success: userResponse.success,
            user: userResponse.data
          }
        } catch (error: any) {
          results.currentUser = {
            success: false,
            error: error.message
          }
        }
      } else {
        results.currentUser = {
          success: false,
          error: 'User not authenticated'
        }
      }

    } catch (error) {
      results.general = {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      }
    }

    setTestResults(results)
    setIsLoading(false)
  }

  return (
    <div className="space-y-6">
      <div className="card">
        <div className="card-header">
          <h1 className="card-title">API Connection Test</h1>
          <p className="card-description">
            Test the connection between frontend and backend APIs
          </p>
        </div>
        <div className="card-content">
          <button
            onClick={runTests}
            disabled={isLoading}
            className="px-6 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors disabled:opacity-50"
          >
            {isLoading ? 'Running Tests...' : 'Run API Tests'}
          </button>
        </div>
      </div>

      {/* Test Results */}
      {Object.keys(testResults).length > 0 && (
        <div className="card">
          <div className="card-header">
            <h2 className="card-title">Test Results</h2>
          </div>
          <div className="card-content">
            <div className="space-y-4">
              {Object.entries(testResults).map(([testName, result]: [string, any]) => (
                <div key={testName} className="border rounded-lg p-4">
                  <h3 className="font-medium text-foreground mb-2 capitalize">
                    {testName.replace(/([A-Z])/g, ' $1').trim()}
                  </h3>
                  <div className="space-y-2">
                    <div className="flex items-center space-x-2">
                      <span className="text-sm text-muted-foreground">Status:</span>
                      <span className={`px-2 py-1 rounded text-xs font-medium ${
                        result.success ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                      }`}>
                        {result.success ? 'Success' : 'Failed'}
                      </span>
                    </div>
                    {result.error && (
                      <div className="text-sm text-red-600 bg-red-50 p-2 rounded">
                        Error: {result.error}
                      </div>
                    )}
                    {result.data && (
                      <div className="text-sm text-green-600 bg-green-50 p-2 rounded">
                        Data received successfully
                      </div>
                    )}
                    {result.user && (
                      <div className="text-sm text-blue-600 bg-blue-50 p-2 rounded">
                        {result.user}
                      </div>
                    )}
                    {result.count !== undefined && (
                      <div className="text-sm text-blue-600 bg-blue-50 p-2 rounded">
                        Count: {result.count}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Current State */}
      <div className="card">
        <div className="card-header">
          <h2 className="card-title">Current State</h2>
        </div>
        <div className="card-content">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h3 className="font-medium mb-2">Authentication</h3>
              <div className="space-y-2 text-sm">
                <div>Status: {isAuthenticated ? 'Authenticated' : 'Not authenticated'}</div>
                {user && (
                  <>
                    <div>Username: {user.username}</div>
                    <div>Email: {user.email}</div>
                  </>
                )}
              </div>
            </div>
            
            <div>
              <h3 className="font-medium mb-2">API Data</h3>
              <div className="space-y-2 text-sm">
                <div>Popular Shows: {popularShows?.data ? `${popularShows.data.length} loaded` : 'Not loaded'}</div>
                <div>Watchlist Stats: {watchlistStats?.data ? 'Loaded' : 'Not loaded'}</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
