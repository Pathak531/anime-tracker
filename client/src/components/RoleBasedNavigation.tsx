import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { useTheme } from "../hooks/useTheme";
import axios from "axios";
import api from "../lib/api";
import { Megaphone } from "lucide-react";

interface CombinedNotification {
  _id: string;
  title: string;
  message?: string;
  content?: string;
  isRead?: boolean;
  createdAt: string;
  type: "notification" | "announcement";
}

interface BellIconWithBadgeProps {
  count?: number;
  onClick?: () => void;
}

function BellIconWithBadge({ count = 0, onClick }: BellIconWithBadgeProps) {
  return (
    <div
      className="relative bg-teal-100 p-1 rounded-lg cursor-pointer"
      onClick={onClick}
    >
      {/* Bell Icon */}
      <svg
        className="w-6 h-6 text-teal-600 animate-wiggle"
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 21 21"
      >
        <path
          fill="none"
          stroke="currentColor"
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M15.585 15.5H5.415A1.65 1.65 0 0 1 4 13a10.526 10.526 0 0 0 1.5-5.415V6.5a4 4 0 0 1 4-4h2a4 4 0 0 1 4 4v1.085c0 1.907.518 3.78 1.5 5.415a1.65 1.65 0 0 1-1.415 2.5zm1.915-11c-.267-.934-.6-1.6-1-2s-1.066-.733-2-1m-10.912 3c.209-.934.512-1.6.912-2s1.096-.733 2.088-1M13 17c-.667 1-1.5 1.5-2.5 1.5S8.667 18 8 17"
        />
      </svg>

      {/* Count Badge */}
      {count > 0 && (
        <div className="px-1 py-0.5 bg-teal-500 min-w-5 rounded-full text-center text-white text-xs absolute -top-2 -end-1 translate-x-1/4 text-nowrap">
          <div className="absolute top-0 start-0 rounded-full -z-10 animate-ping bg-teal-200 w-full h-full"></div>
          {count > 99 ? "99+" : count}
        </div>
      )}
    </div>
  );
}

export default function RoleBasedNavigation() {
  const { user, isAuthenticated, logout } = useAuth();
  const { theme, setTheme } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();

  const toggleTheme = () => setTheme(theme === "dark" ? "light" : "dark");

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  const [notificationCount, setNotificationCount] = useState(0);
  const [reportCount, setReportCount] = useState(0);
  const [showNotifications, setShowNotifications] = useState(false);
  const [notificationItems, setNotificationItems] = useState<
    CombinedNotification[]
  >([]);

  // Fetch notifications/reports
  useEffect(() => {
    const fetchData = async () => {
      const token = localStorage.getItem("token");
      const headers = token ? { Authorization: `Bearer ${token}` } : {};

      if (user && !user.isAdmin) {
        try {
          const countResponse = await axios.get<{ count: number }>(
            "/notifications/count",
            { headers }
          );
          setNotificationCount(countResponse.data.count);

          const itemsResponse = await axios.get<{
            notifications: CombinedNotification[];
          }>("/notifications", { headers });
          setNotificationItems(itemsResponse.data.notifications);
        } catch (error) {
          console.error("Failed to fetch notifications data:", error);
        }
      }

      if (user?.isAdmin) {
        try {
          const reportCountResponse = await api.get<{ count: number }>(
            "/admin/reports/count"
          );
          setReportCount(reportCountResponse.data.count);
        } catch (error) {
          console.error("Failed to fetch report count:", error);
        }
      }
    };

    fetchData();
  }, [user, location.pathname]);

  // Unauthenticated navigation
  if (!isAuthenticated) {
    return (
      <nav className="bg-gray-800 text-white px-4 py-3 fixed top-0 left-0 right-0 z-50 flex justify-between items-center w-full shadow-lg">
        <Link to="/" className="font-bold text-xl hover:text-gray-300">
          Anime Tracker
        </Link>

        <div className="hidden md:flex items-center space-x-6">
          <Link to="/" className="hover:text-gray-300">
            Home
          </Link>
          <Link to="/shows" className="hover:text-gray-300">
            Shows
          </Link>
          <Link to="/watchlist" className="hover:text-gray-300">
            Watchlist
          </Link>
          <Link to="/clubs" className="hover:text-gray-300">
            Clubs
          </Link>
          <Link to="/dashboard" className="hover:text-gray-300">
            Dashboard
          </Link>
        </div>

        <div className="flex items-center space-x-3">
          <button onClick={toggleTheme} aria-label="Toggle theme" className="p-2 rounded-lg hover:bg-gray-700 transition-colors">
            {theme === "dark" ? "☀️" : "🌙"}
          </button>
          <Link to="/login" className="hover:text-gray-300 px-3 py-2 rounded-lg hover:bg-gray-700 transition-colors">
            Login
          </Link>
          <Link to="/register" className="hover:text-gray-300 px-3 py-2 rounded-lg hover:bg-gray-700 transition-colors">
            Register
          </Link>
        </div>
      </nav>
    );
  }

  // Authenticated navigation
  return (
    <nav className="bg-gray-800 text-white px-4 py-3 flex justify-between items-center w-full fixed top-0 left-0 right-0 z-50 shadow-lg">
      <Link to="/" className="font-bold text-xl hover:text-gray-300">
        Anime Tracker
      </Link>

      <div className="hidden md:flex items-center space-x-6">
        <Link to="/" className="hover:text-gray-300">
          Home
        </Link>
        <Link to="/shows" className="hover:text-gray-300">
          Shows
        </Link>
        <Link to="/watchlist" className="hover:text-gray-300">
          Watchlist
        </Link>
        <Link to="/clubs" className="hover:text-gray-300">
          Clubs
        </Link>
        <Link to="/dashboard" className="hover:text-gray-300">
          Dashboard
        </Link>
        {user?.isAdmin && (
          <Link to="/admin" className="hover:text-gray-300">
            Admin
          </Link>
        )}
      </div>

      <div className="flex items-center space-x-3">
        {/* Bell for regular users */}
        {!user?.isAdmin && (
          <div className="relative">
            <BellIconWithBadge
              count={notificationCount}
              onClick={() => setShowNotifications(!showNotifications)}
            />

            {showNotifications && (
              <div className="absolute right-0 mt-2 w-80 bg-white dark:bg-gray-800 rounded-lg shadow-xl border dark:border-gray-700 overflow-hidden z-50">
                <div className="p-4 font-semibold border-b dark:border-gray-700 bg-gray-50 dark:bg-gray-700">
                  Notifications
                </div>
                <div className="max-h-96 overflow-y-auto">
                  {notificationItems.length > 0 ? (
                    notificationItems.map((item) => (
                      <Link
                        key={item._id}
                        to="/notifications"
                        onClick={() => setShowNotifications(false)}
                        className={`flex items-start gap-3 p-4 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors ${
                          item.type === "notification" && !item.isRead
                            ? "bg-blue-50 dark:bg-blue-900/20"
                            : ""
                        }`}
                      >
                        <div className="flex-shrink-0 mt-1">
                          {item.type === "announcement" ? (
                            <Megaphone className="w-5 h-5 text-blue-500" />
                          ) : (
                            <svg
                              className="w-5 h-5 text-teal-500"
                              xmlns="http://www.w3.org/2000/svg"
                              viewBox="0 0 21 21"
                            >
                              <path
                                fill="none"
                                stroke="currentColor"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                d="M15.585 15.5H5.415A1.65 1.65 0 0 1 4 13a10.526 10.526 0 0 0 1.5-5.415V6.5a4 4 0 0 1 4-4h2a4 4 0 0 1 4 4v1.085c0 1.907.518 3.78 1.5 5.415a1.65 1.65 0 0 1-1.415 2.5zm1.915-11c-.267-.934-.6-1.6-1-2s-1.066-.733-2-1m-10.912 3c.209-.934.512-1.6.912-2s1.096-.733 2.088-1M13 17c-.667 1-1.5 1.5-2.5 1.5S8.667 18 8 17"
                              />
                            </svg>
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-semibold text-sm text-gray-900 dark:text-white truncate">
                            {item.title}
                          </p>
                          <p className="text-xs text-gray-600 dark:text-gray-400 line-clamp-2 mt-1">
                            {item.message || item.content}
                          </p>
                          <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">
                            {new Date(item.createdAt).toLocaleString()}
                          </p>
                        </div>
                      </Link>
                    ))
                  ) : (
                    <div className="p-6 text-center text-sm text-gray-500">
                      No notifications yet.
                    </div>
                  )}
                </div>
                <div className="p-3 border-t dark:border-gray-700 bg-gray-50 dark:bg-gray-700">
                  <Link
                    to="/notifications"
                    onClick={() => setShowNotifications(false)}
                    className="text-sm font-medium text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300 block text-center"
                  >
                    View all notifications
                  </Link>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Bell for admins */}
        {user?.isAdmin && (
          <Link to="/admin/spoiler">
            <BellIconWithBadge count={reportCount} />
          </Link>
        )}

        {/* Theme toggle */}
        <button
          onClick={toggleTheme}
          className="p-2 rounded-lg hover:bg-gray-700 transition-colors"
        >
          {theme === "dark" ? "☀️" : "🌙"}
        </button>

        {/* Profile + Logout */}
        <div className="hidden md:flex items-center space-x-4">
          <Link to="/profile" className="hover:text-gray-300">
            Profile
          </Link>
          <button onClick={handleLogout} className="hover:text-gray-300">
            Logout
          </button>
        </div>
      </div>
    </nav>
  );
}
