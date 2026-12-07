import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import { resolveMediaUrl } from '../utils/mediaUrl';
import { FiSun, FiMoon, FiBell, FiUser, FiMenu } from 'react-icons/fi';
import { useState, useEffect } from 'react';
import api from '../utils/api';

const Header = ({ onMenuClick }) => {
  const { user, logout, teacherApplicationPending } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [notifications, setNotifications] = useState([]);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const homePath = teacherApplicationPending
    ? '/dashboard'
    : user?.role === 'student'
      ? '/courses'
      : '/dashboard';

  useEffect(() => {
    fetchNotifications();
    const interval = setInterval(fetchNotifications, 30000);
    const onFocus = () => fetchNotifications();
    window.addEventListener('focus', onFocus);
    return () => {
      clearInterval(interval);
      window.removeEventListener('focus', onFocus);
    };
  }, []);

  const fetchNotifications = async () => {
    try {
      const response = await api.get('/notifications?unreadOnly=true');
      setNotifications(response.data.notifications);
    } catch (error) {
      console.error('Failed to fetch notifications:', error);
    }
  };

  const markAsRead = async (id) => {
    try {
      await api.put(`/notifications/${id}/read`);
      setNotifications((prev) => prev.filter((n) => n.id !== id));
    } catch (error) {
      console.error('Failed to mark notification as read:', error);
    }
  };

  const markAllAsRead = async () => {
    try {
      await api.put('/notifications/read-all');
      setNotifications([]);
    } catch (error) {
      console.error('Failed to mark all notifications as read:', error);
    }
  };

  return (
    <header className="fixed top-0 left-0 right-0 bg-white dark:bg-gray-800 shadow-md z-50">
      <div className="flex items-center justify-between gap-2 px-4 py-3 sm:px-6 sm:py-4">
        <div className="flex min-w-0 flex-1 items-center gap-2 sm:gap-3">
          {typeof onMenuClick === 'function' ? (
            <button
              type="button"
              onClick={onMenuClick}
              className="shrink-0 rounded-lg p-2 text-gray-700 hover:bg-gray-100 dark:text-gray-200 dark:hover:bg-gray-700 lg:hidden"
              aria-label="Open menu"
            >
              <FiMenu className="h-6 w-6" />
            </button>
          ) : null}
          <Link
            to={homePath}
            className="truncate text-xl font-bold text-primary-600 sm:text-2xl"
          >
            AI LMS
          </Link>
        </div>

        <div className="flex shrink-0 items-center gap-2 sm:gap-4">
          {/* Theme Toggle */}
          <button
            onClick={toggleTheme}
            className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
            aria-label="Toggle theme"
          >
            {theme === 'dark' ? (
              <FiSun className="w-5 h-5" />
            ) : (
              <FiMoon className="w-5 h-5" />
            )}
          </button>

          {/* Notifications */}
          <div className="relative">
            <button
              onClick={() => {
                setShowProfileMenu(false);
                if (!showNotifications) {
                  fetchNotifications();
                }
                setShowNotifications((prev) => !prev);
              }}
              className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 relative"
              aria-label="Notifications"
              aria-expanded={showNotifications}
            >
              <FiBell className="w-5 h-5" />
              {notifications.length > 0 && (
                <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
              )}
            </button>

            {showNotifications && (
              <div className="fixed right-4 top-16 z-[60] w-[min(22rem,calc(100vw-2rem))] rounded-lg border border-gray-200 bg-white shadow-lg dark:border-gray-700 dark:bg-gray-800 sm:absolute sm:right-0 sm:top-auto sm:mt-2 sm:w-80 max-h-[min(24rem,70vh)] overflow-y-auto">
                <div className="p-4 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between">
                  <h3 className="font-semibold">Notifications</h3>
                  {notifications.length > 0 && (
                    <button
                      type="button"
                      onClick={markAllAsRead}
                      className="text-xs text-primary-600 hover:underline"
                    >
                      Mark all read
                    </button>
                  )}
                </div>
                {notifications.length === 0 ? (
                  <div className="p-4 text-center text-gray-500">No new notifications</div>
                ) : (
                  <div className="divide-y divide-gray-200 dark:divide-gray-700">
                    {notifications.map((notification) => (
                      <div
                        key={notification.id}
                        className="p-4 hover:bg-gray-50 dark:hover:bg-gray-700 cursor-pointer"
                        onClick={() => markAsRead(notification.id)}
                      >
                        <div className="font-medium">{notification.title}</div>
                        <div className="text-sm text-gray-600 dark:text-gray-400">
                          {notification.message}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Profile Menu */}
          <div className="relative">
            <button
              onClick={() => {
                setShowNotifications(false);
                setShowProfileMenu((prev) => !prev);
              }}
              className="flex items-center space-x-2 p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700"
              aria-expanded={showProfileMenu}
            >
              {user?.avatar ? (
                <img
                  src={resolveMediaUrl(user.avatar)}
                  alt=""
                  className="w-8 h-8 rounded-full object-cover"
                />
              ) : (
                <FiUser className="w-5 h-5" />
              )}
              <span className="hidden md:block">{user?.firstName}</span>
            </button>

            {showProfileMenu && (
              <div className="fixed right-4 top-16 z-[60] w-48 rounded-lg border border-gray-200 bg-white shadow-lg dark:border-gray-700 dark:bg-gray-800 sm:absolute sm:right-0 sm:top-auto sm:mt-2">
                <Link
                  to="/profile"
                  className="block px-4 py-2 hover:bg-gray-50 dark:hover:bg-gray-700"
                  onClick={() => setShowProfileMenu(false)}
                >
                  Profile
                </Link>
                <button
                  onClick={() => {
                    logout();
                    setShowProfileMenu(false);
                  }}
                  className="block w-full text-left px-4 py-2 hover:bg-gray-50 dark:hover:bg-gray-700"
                >
                  Logout
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;

