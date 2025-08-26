import { Link } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { useTheme } from '../hooks/useTheme'
import { 
  BookOpen, 
  Users, 
  TrendingUp, 
  Shield, 
  Star, 
  Zap,
  ArrowRight,
  Play,
  CheckCircle
} from 'lucide-react'

export default function Home() {
  const { isAuthenticated } = useAuth()
  const { theme, setTheme } = useTheme()

  const features = [
    {
      icon: BookOpen,
      title: 'Track Your Progress',
      description: 'Keep track of watched episodes, seasons, and shows with detailed progress tracking.'
    },
    {
      icon: Users,
      title: 'Join Communities',
      description: 'Create and join clubs to discuss your favorite shows with other fans.'
    },
    {
      icon: TrendingUp,
      title: 'AI Recommendations',
      description: 'Get personalized show recommendations based on your watching history and preferences.'
    },
    {
      icon: Shield,
      title: 'Spoiler Protection',
      description: 'Choose what spoilers to see and protect others from unwanted reveals.'
    },
    {
      icon: Star,
      title: 'Rate & Review',
      description: 'Share your thoughts and ratings on shows, episodes, and characters.'
    },
    {
      icon: Zap,
      title: 'Real-time Updates',
      description: 'Get notifications for new episodes, club activities, and friend updates.'
    }
  ]

  const stats = [
    { label: 'Active Users', value: '10K+' },
    { label: 'Shows Tracked', value: '50K+' },
    { label: 'Community Clubs', value: '500+' },
    { label: 'Episodes Logged', value: '1M+' }
  ]

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 items-center justify-between">
            <div className="flex items-center">
              <h1 className="text-2xl font-bold text-foreground">Anime Tracker</h1>
            </div>
            
            <div className="flex items-center space-x-4">
              {/* Theme toggle */}
              <div className="flex items-center space-x-1 bg-muted rounded-md p-1">
                <button
                  onClick={() => setTheme('light')}
                  className={`p-1.5 rounded-sm transition-colors ${
                    theme === 'light' ? 'bg-background shadow-sm' : 'hover:bg-accent'
                  }`}
                >
                  <Play className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setTheme('dark')}
                  className={`p-1.5 rounded-sm transition-colors ${
                    theme === 'dark' ? 'bg-background shadow-sm' : 'hover:bg-accent'
                  }`}
                >
                  <CheckCircle className="w-4 h-4" />
                </button>
              </div>
              
              {isAuthenticated ? (
                <Link
                  to="/app"
                  className="btn-primary"
                >
                  Go to Dashboard
                </Link>
              ) : (
                <div className="flex items-center space-x-2">
                  <Link
                    to="/login"
                    className="btn-outline"
                  >
                    Sign In
                  </Link>
                  <Link
                    to="/register"
                    className="btn-primary"
                  >
                    Get Started
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-4xl font-bold tracking-tight text-foreground sm:text-6xl">
            Your Ultimate
            <span className="text-primary"> Anime & TV Series</span>
            <br />
            Tracker
          </h1>
          <p className="mt-6 text-lg leading-8 text-muted-foreground max-w-2xl mx-auto">
            Track your watchlist, join community discussions, and discover new shows with AI-powered recommendations. 
            The perfect companion for every anime and TV series fan.
          </p>
          <div className="mt-10 flex items-center justify-center gap-x-6">
            {!isAuthenticated && (
              <Link
                to="/register"
                className="btn-primary text-lg px-8 py-3"
              >
                Start Tracking Now
                <ArrowRight className="ml-2 w-5 h-5" />
              </Link>
            )}
            <Link
              to="/app"
              className="btn-outline text-lg px-8 py-3"
            >
              Explore Features
            </Link>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 bg-muted/50">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 gap-8 md:grid-cols-4">
            {stats.map((stat) => (
              <div key={stat.label} className="text-center">
                <div className="text-3xl font-bold text-primary">{stat.value}</div>
                <div className="text-sm text-muted-foreground">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
              Everything you need to track your shows
            </h2>
            <p className="mt-4 text-lg text-muted-foreground">
              Powerful features designed to enhance your anime and TV series watching experience.
            </p>
          </div>
          
          <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
            {features.map((feature) => (
              <div key={feature.title} className="card p-6">
                <div className="flex items-center justify-center w-12 h-12 rounded-lg bg-primary/10 text-primary mb-4">
                  <feature.icon className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-semibold text-foreground mb-2">
                  {feature.title}
                </h3>
                <p className="text-muted-foreground">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-primary">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-bold tracking-tight text-primary-foreground sm:text-4xl">
            Ready to start tracking your shows?
          </h2>
          <p className="mt-4 text-lg text-primary-foreground/90">
            Join thousands of anime and TV series fans who are already using Anime Tracker.
          </p>
          <div className="mt-10">
            {!isAuthenticated ? (
              <Link
                to="/register"
                className="btn bg-primary-foreground text-primary hover:bg-primary-foreground/90 text-lg px-8 py-3"
              >
                Get Started Free
                <ArrowRight className="ml-2 w-5 h-5" />
              </Link>
            ) : (
              <Link
                to="/app"
                className="btn bg-primary-foreground text-primary hover:bg-primary-foreground/90 text-lg px-8 py-3"
              >
                Go to Dashboard
                <ArrowRight className="ml-2 w-5 h-5" />
              </Link>
            )}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h3 className="text-lg font-semibold text-foreground mb-2">Anime Tracker</h3>
            <p className="text-muted-foreground">
              Built with ❤️ for anime and TV series fans
            </p>
          </div>
        </div>
      </footer>
    </div>
  )
}
