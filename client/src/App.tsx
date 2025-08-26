import { Routes, Route } from 'react-router-dom'
import { ThemeProvider } from './hooks/useTheme'
import { AuthProvider } from './hooks/useAuth'
import Layout from './components/Layout'
import Home from './pages/Home'
import Dashboard from './pages/Dashboard'
import Watchlist from './pages/Watchlist'
import Shows from './pages/Shows'
import Clubs from './pages/Clubs'
import Profile from './pages/Profile'
import Login from './pages/Login'
import Register from './pages/Register'
import TestAPI from './pages/TestAPI'
import NotFound from './pages/NotFound'

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <Routes>
          <Route element={<Layout />}>
            <Route path="/" element={<Home />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/watchlist" element={<Watchlist />} />
            <Route path="/shows" element={<Shows />} />
            <Route path="/clubs" element={<Clubs />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/test-api" element={<TestAPI />} />
          </Route>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;