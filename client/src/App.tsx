import { Routes, Route } from 'react-router-dom'
import { ThemeProvider } from './hooks/useTheme'
// Added AuthProvider import for authentication
import { AuthProvider } from './hooks/useAuth'
import Layout from './components/Layout'
import Home from './pages/Home'
import Dashboard from './pages/Dashboard'
import Watchlist from './pages/Watchlist'
import Shows from './pages/Shows'
import ShowDetail from './pages/ShowDetail'
import Clubs from './pages/Clubs'
import Discussions from './pages/Discussions'
import Profile from './pages/Profile'
import Analytics from './pages/Analytics'
import Login from './pages/Login'
import Register from './pages/Register'
import TermsOfService from './pages/TermsOfService'
import PrivacyPolicy from './pages/PrivacyPolicy'
import Help from './pages/Help'
import ForgotPassword from './pages/ForgotPassword'
import ResetPassword from './pages/ResetPassword'
import NotFound from './pages/NotFound'
import Reminders from './pages/Reminders'
import Notifications from './pages/Notifications'
import AdminPanel from './pages/AdminPanel'
import AdminDashboard from './pages/AdminDashboard'
import AdminUsers from './pages/AdminUsers'
import AdminSeries from './pages/AdminSeries'
import AdminContent from './pages/AdminContent'
import AdminSpoiler from './pages/AdminSpoiler'
import AdminAnalytics from './pages/AdminAnalytics'
import AdminSettings from './pages/AdminSettings'
import AdminAnnouncements from './pages/AdminAnnouncements'
import AdminGuard from './components/AdminGuard'
import UserGuard from './components/UserGuard'


function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <Routes>
          <Route element={<Layout />}>
            <Route path="/" element={<Home />} />
            <Route
              path="/dashboard"
              element={
                <UserGuard>
                  <Dashboard />
                </UserGuard>
              }
            />
            <Route
              path="/watchlist"
              element={
                <UserGuard>
                  <Watchlist />
                </UserGuard>
              }
            />
            <Route path="/shows" element={<Shows />} />
            <Route
              path="/shows/:mediaType/:id"
              element={
                <UserGuard>
                  <ShowDetail />
                </UserGuard>
              }
            />
            <Route
              path="/clubs"
              element={
                <UserGuard>
                  <Clubs />
                </UserGuard>
              }
            />
            <Route
              path="/discussions"
              element={
                <UserGuard>
                  <Discussions />
                </UserGuard>
              }
            />
            <Route
              path="/profile"
              element={
                <UserGuard>
                  <Profile />
                </UserGuard>
              }
            />
            <Route
              path="/analytics"
              element={
                <UserGuard>
                  <Analytics />
                </UserGuard>
              }
            />
            <Route
              path="/reminders"
              element={
                <UserGuard>
                  <Reminders />
                </UserGuard>
              }
            />
            <Route
              path="/notifications"
              element={
                <UserGuard>
                  <Notifications />
                </UserGuard>
              }
            />
            <Route path="/help" element={<Help />} />
          </Route>
          <Route
            path="/admin"
            element={
              <AdminGuard>
                <AdminPanel />
              </AdminGuard>
            }
          >
            <Route index element={<AdminDashboard />} />
            <Route path="dashboard" element={<AdminDashboard />} />
            <Route path="users" element={<AdminUsers />} />
            <Route path="series" element={<AdminSeries />} />
            <Route path="content" element={<AdminContent />} />
            <Route path="spoiler" element={<AdminSpoiler />} />
            <Route path="analytics" element={<AdminAnalytics />} />
            <Route path="settings" element={<AdminSettings />} />
            <Route path="announcements" element={<AdminAnnouncements />} />
          </Route>
          {/* Added auth routes */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/terms-of-service" element={<TermsOfService />} />
          <Route path="/privacy-policy" element={<PrivacyPolicy />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password" element={<ResetPassword />} />
          <Route path="*" element={<NotFound />} />
        </Routes>

      </AuthProvider>
    </ThemeProvider>
  )
}

export default App
