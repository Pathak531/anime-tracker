import { Link } from 'react-router-dom'
import { ArrowLeft, HelpCircle, Search, List, Star, Users, Settings, MessageSquare } from 'lucide-react'

export default function Help() {
  return (
    <div className="min-h-screen bg-background py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <Link
            to="/"
            className="inline-flex items-center text-sm text-muted-foreground hover:text-foreground mb-4"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Home
          </Link>
          <h1 className="text-3xl font-bold text-foreground mb-2">Help & Documentation</h1>
          <p className="text-muted-foreground">Everything you need to know about using Anime & TV Series Tracker</p>
        </div>

        {/* Content */}
        <div className="prose prose-gray dark:prose-invert max-w-none">
          <section className="mb-8">
            <h2 className="text-2xl font-semibold text-foreground mb-4 flex items-center">
              <HelpCircle className="w-6 h-6 mr-2" />
              Getting Started
            </h2>
            <p className="text-muted-foreground mb-4">
              Welcome to Anime & TV Series Tracker! Here's how to get started with tracking your favorite anime and TV shows.
            </p>
            <ol className="list-decimal list-inside text-muted-foreground ml-4 mb-4">
              <li>Create an account or log in to access all features</li>
              <li>Browse shows using the search or explore trending/popular content</li>
              <li>Add shows to your watchlist to track your progress</li>
              <li>Rate and review shows you've watched</li>
              <li>Join clubs to discuss shows with other fans</li>
            </ol>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-semibold text-foreground mb-4 flex items-center">
              <Search className="w-6 h-6 mr-2" />
              Searching for Shows
            </h2>
            <p className="text-muted-foreground mb-4">
              Find anime and TV shows using our powerful search and filter system.
            </p>
            <ul className="list-disc list-inside text-muted-foreground ml-4 mb-4">
              <li>Use the search bar to find specific titles</li>
              <li>Filter by type (All, TV Series, Movies)</li>
              <li>Filter by genre, language, year, and sort by popularity, rating, etc.</li>
              <li>Browse popular movies, TV shows, trending content, and AI recommendations</li>
            </ul>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-semibold text-foreground mb-4 flex items-center">
              <List className="w-6 h-6 mr-2" />
              Managing Your Watchlist
            </h2>
            <p className="text-muted-foreground mb-4">
              Keep track of shows you're watching, planning to watch, or have completed.
            </p>
            <ul className="list-disc list-inside text-muted-foreground ml-4 mb-4">
              <li>Add shows to your watchlist from the Shows page</li>
              <li>Update your progress and mark episodes as watched</li>
              <li>Categorize shows as Watching, Completed, On Hold, or Dropped</li>
              <li>Set reminders for new episodes or seasons</li>
              <li>View your watchlist statistics on the Dashboard</li>
            </ul>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-semibold text-foreground mb-4 flex items-center">
              <Star className="w-6 h-6 mr-2" />
              Reviews and Ratings
            </h2>
            <p className="text-muted-foreground mb-4">
              Share your thoughts and rate the shows you've watched.
            </p>
            <ul className="list-disc list-inside text-muted-foreground ml-4 mb-4">
              <li>Rate shows on a 1-10 scale</li>
              <li>Write detailed reviews to share with the community</li>
              <li>Read reviews from other users</li>
              <li>Edit or delete your own reviews</li>
            </ul>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-semibold text-foreground mb-4 flex items-center">
              <Users className="w-6 h-6 mr-2" />
              Clubs and Community
            </h2>
            <p className="text-muted-foreground mb-4">
              Connect with other anime fans through clubs and discussions.
            </p>
            <ul className="list-disc list-inside text-muted-foreground ml-4 mb-4">
              <li>Join existing clubs or create your own</li>
              <li>Participate in discussions about your favorite shows</li>
              <li>Share your watchlist publicly</li>
              <li>Follow other users to see their activity</li>
            </ul>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-semibold text-foreground mb-4 flex items-center">
              <MessageSquare className="w-6 h-6 mr-2" />
              Polls and Discussions
            </h2>
            <p className="text-muted-foreground mb-4">
              Engage with the community through polls and discussions.
            </p>
            <ul className="list-disc list-inside text-muted-foreground ml-4 mb-4">
              <li>Create and vote on polls about shows</li>
              <li>Start discussions on various topics</li>
              <li>Comment on posts and polls</li>
              <li>View analytics for your activity</li>
            </ul>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-semibold text-foreground mb-4 flex items-center">
              <Settings className="w-6 h-6 mr-2" />
              Account Settings
            </h2>
            <p className="text-muted-foreground mb-4">
              Manage your account and preferences.
            </p>
            <ul className="list-disc list-inside text-muted-foreground ml-4 mb-4">
              <li>Update your profile information</li>
              <li>Change your password</li>
              <li>Manage notification preferences</li>
              <li>View your activity and statistics</li>
            </ul>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-semibold text-foreground mb-4">Frequently Asked Questions</h2>

            <div className="space-y-4">
              <div>
                <h3 className="font-medium text-foreground">How do I reset my password?</h3>
                <p className="text-muted-foreground">Use the "Forgot Password" link on the login page to reset your password.</p>
              </div>

              <div>
                <h3 className="font-medium text-foreground">Can I import my existing watchlist?</h3>
                <p className="text-muted-foreground">Currently, we don't support importing watchlists from other services, but you can manually add shows to your watchlist.</p>
              </div>

              <div>
                <h3 className="font-medium text-foreground">How do I delete my account?</h3>
                <p className="text-muted-foreground">Contact support through the application or email support@animetracker.com to request account deletion.</p>
              </div>

              <div>
                <h3 className="font-medium text-foreground">Is my data private?</h3>
                <p className="text-muted-foreground">Your watchlist and reviews are private by default. You can choose to make your watchlist public in your profile settings.</p>
              </div>

              <div>
                <h3 className="font-medium text-foreground">How do I report inappropriate content?</h3>
                <p className="text-muted-foreground">Use the report feature on posts, reviews, or user profiles, or contact support directly.</p>
              </div>
            </div>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-semibold text-foreground mb-4">Contact Support</h2>
            <p className="text-muted-foreground mb-4">
              If you need further assistance, don't hesitate to contact our support team.
            </p>
            <ul className="list-disc list-inside text-muted-foreground ml-4 mb-4">
              <li>Email: support@animetracker.com</li>
              <li>Response time: Within 24-48 hours</li>
              <li>Include your username and detailed description of the issue</li>
            </ul>
          </section>
        </div>

        {/* Footer */}
        <div className="mt-12 pt-8 border-t border-border">
          <div className="text-center">
            <Link
              to="/"
              className="btn-primary inline-flex items-center"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Home
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
