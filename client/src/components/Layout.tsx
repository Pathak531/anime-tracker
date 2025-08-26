import { useState } from "react";
import { Outlet, NavLink } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { useTheme } from "../hooks/useTheme";
import { Sun, Moon, Menu, X } from "lucide-react";

export default function Layout() {
  const { user, logout } = useAuth();
  const { theme = "light", setTheme } = useTheme(); // fallback to "light"
  const [menuOpen, setMenuOpen] = useState(false);

  const navLinks = [
    { to: "/shows", label: "All Shows" },
    { to: "/watchlist/watching", label: "Watching" },
    { to: "/watchlist/completed", label: "Completed" },
    { to: "/watchlist/on-hold", label: "On Hold" },
    { to: "/watchlist/dropped", label: "Dropped" },
    { to: "/watchlist/plan-to-watch", label: "Plan to Watch" },
  ];

  return (
    <div className={`min-h-screen transition-colors ${theme === "dark" ? "bg-gray-900 text-white" : "bg-white text-gray-900"}`}>
      <nav className={`shadow-md px-4 py-3 ${theme === "dark" ? "bg-gray-800" : "bg-gray-100"}`}>
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <NavLink to="/" className="text-xl font-bold">
            Anime Tracker
          </NavLink>
          <div className="hidden md:flex items-center space-x-6">
            {navLinks.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                className={({ isActive }) =>
                  `hover:text-blue-500 transition ${isActive ? "text-blue-500 font-semibold" : ""}`
                }
              >
                {link.label}
              </NavLink>
            ))}
            {user && (
              <NavLink
                to="/dashboard"
                className={({ isActive }) =>
                  `hover:text-blue-500 transition ${isActive ? "text-blue-500 font-semibold" : ""}`
                }
              >
                Dashboard
              </NavLink>
            )}
          </div>
          <div className="flex items-center space-x-3">
            <button
              aria-label="Toggle Theme"
              onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
              className="p-2 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-700 transition"
            >
              {theme === "dark" ? <Sun size={20} /> : <Moon size={20} />}
            </button>
            {user ? (
              <>
                <NavLink to="/profile" className="hover:text-blue-500 transition">
                  Profile
                </NavLink>
                <button
                  onClick={logout}
                  className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <NavLink to="/login" className="hover:text-blue-500 transition">
                  Login
                </NavLink>
                <NavLink to="/register" className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition">
                  Register
                </NavLink>
              </>
            )}
            <button
              className="md:hidden p-2 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-700 transition"
              onClick={() => setMenuOpen(!menuOpen)}
            >
              {menuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>
        {menuOpen && (
          <div className="md:hidden mt-3 flex flex-col space-y-2 px-2">
            {navLinks.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                className={({ isActive }) =>
                  `block px-3 py-2 rounded hover:bg-gray-200 dark:hover:bg-gray-700 transition ${isActive ? "bg-gray-200 dark:bg-gray-700 font-semibold" : ""}`
                }
                onClick={() => setMenuOpen(false)}
              >
                {link.label}
              </NavLink>
            ))}
            {user && (
              <NavLink
                to="/dashboard"
                className="block px-3 py-2 rounded hover:bg-gray-200 dark:hover:bg-gray-700"
                onClick={() => setMenuOpen(false)}
              >
                Dashboard
              </NavLink>
            )}
          </div>
        )}
      </nav>
      <main className="max-w-7xl mx-auto px-4 py-8">
        <Outlet />
      </main>
    </div>
  );
}
