import { useEffect, useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import api from '../utils/api';
import { Bell, Megaphone, Trash2, Loader2 } from 'lucide-react';

interface Notification {
  _id: string;
  title: string;
  message?: string; // For user notifications
  content?: string; // For announcements
  isRead?: boolean;
  createdAt: string;
  type: 'notification' | 'announcement';
}

export default function Notifications() {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const fetchNotifications = async () => {
    if (!user) return;
    try {
      setLoading(true);
      const response = await api.get<{ notifications: Notification[] }>('/notifications');
      setNotifications(response.data.notifications);
    } catch (err) {
      setError('Failed to load notifications.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, [user]);

  const handleMarkAsRead = async (id: string) => {
    setActionLoading(`read-${id}`);
    try {
      await api.put(`/notifications/${id}/read`);
      setNotifications(prev =>
        prev.map(n => (n._id === id ? { ...n, isRead: true } : n))
      );
    } catch (err) {
      console.error('Failed to mark as read', err);
    } finally {
      setActionLoading(null);
    }
  };



  const handleDeleteAll = async () => {
    if (window.confirm('Are you sure you want to delete all your notifications? This cannot be undone.')) {
      setActionLoading('delete-all');
      try {
        await api.delete('/notifications/all');
        // Announcements are not deleted, so we refetch to see them again.
        await fetchNotifications();
      } catch (err) {
        console.error('Failed to delete all', err);
      } finally {
        setActionLoading(null);
      }
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center py-12">
        <Loader2 className="w-8 h-8 animate-spin" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="card p-6 text-center">
        <p className="text-red-600">{error}</p>
      </div>
    );
  }

  if (notifications.length === 0) {
    return (
      <div className="card p-12 text-center max-w-3xl mx-auto">
        <Bell className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
        <h3 className="text-xl font-semibold mb-2">All caught up!</h3>
        <p className="text-muted-foreground">You have no new notifications.</p>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">Notifications</h1>
        <div className="flex gap-2">
          {/* Removed "Mark all as read" button as per user feedback */}
          {/* <button onClick={handleMarkAllAsRead} className="btn-outline text-sm" disabled={actionLoading === 'read-all'}>
            {actionLoading === 'read-all' ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4 mr-2" />}
            Mark all as read
          </button> */}
          <button onClick={handleDeleteAll} className="btn-outline text-sm text-red-600 hover:bg-red-50" disabled={actionLoading === 'delete-all'}>
            {actionLoading === 'delete-all' ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4 mr-2" />}
            Delete all
          </button>
        </div>
      </div>

      <div className="space-y-4">
        {notifications.map((notif) => (
          <div
            key={notif._id}
            className={`card p-4 flex items-start gap-4 ${
              notif.type === 'notification' && !notif.isRead ? 'border-l-4 border-primary' : ''
            }`}
          >
            <div className="flex-shrink-0 mt-1">
              {notif.type === 'announcement' ? <Megaphone className="w-6 h-6 text-blue-500" /> : <Bell className="w-6 h-6 text-teal-500" />}
            </div>
            <div className="flex-1">
              <div className="flex justify-between items-start">
                <h2 className="font-semibold">{notif.title}</h2>
                {notif.type === 'notification' && !notif.isRead && (
                  <button onClick={() => handleMarkAsRead(notif._id)} className="text-xs btn-outline px-2 py-1" disabled={actionLoading === `read-${notif._id}`}>
                    {actionLoading === `read-${notif._id}` ? <Loader2 className="w-3 h-3 animate-spin" /> : 'Mark as read'}
                  </button>
                )}
              </div>
              <p className="text-sm text-muted-foreground mt-1">{notif.message || notif.content}</p>
              <p className="text-xs text-muted-foreground mt-2">{new Date(notif.createdAt).toLocaleString()}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
