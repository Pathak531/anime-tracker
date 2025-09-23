import { useEffect, useState } from 'react';
import { Megaphone, X } from 'lucide-react';
import api from '../lib/api';

interface Announcement {
  _id: string;
  title: string;
  content: string;
  createdAt?: string;
}

export default function AnnouncementBanner() {
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [loading, setLoading] = useState(true);
  const [dismissed, setDismissed] = useState<Set<string>>(new Set());

  useEffect(() => {
    fetchAnnouncements();
  }, []);

  const fetchAnnouncements = async () => {
    try {
      setLoading(true);
      const response = await api.get<{ announcements: Announcement[] }>('/admin/announcements/active');
      setAnnouncements(response.data.announcements);
    } catch (error) {
      console.error('Failed to fetch announcements:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDismiss = (id: string) => {
    setDismissed(prev => new Set([...prev, id]));
  };

  const visibleAnnouncements = announcements.filter(ann => !dismissed.has(ann._id));

  if (loading || visibleAnnouncements.length === 0) {
    return null;
  }

  return (
    <div className="space-y-3 mb-6">
      {visibleAnnouncements.map((announcement) => (
        <div
      key={announcement._id}
      className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-lg p-4 shadow-sm"
    >
      <div className="flex items-start justify-between">
        <div className="flex items-start gap-3">
          <Megaphone className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" />
          <div className="flex-1">
            <h3 className="font-semibold text-blue-900 mb-1">
              {announcement.title}
            </h3>
            <p className="text-blue-800 text-sm">
              {announcement.content}
            </p>
            {announcement.createdAt && (
              <p className="text-blue-600 text-xs mt-2">
                {new Date(announcement.createdAt).toLocaleDateString()}
              </p>
            )}
          </div>
        </div>
        <button
          onClick={() => handleDismiss(announcement._id)}
          className="text-blue-400 hover:text-blue-600 transition-colors"
          aria-label="Dismiss announcement"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
      ))}
    </div>
  );
}
