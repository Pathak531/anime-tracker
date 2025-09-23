interface Announcement {
    _id: string;
    title: string;
    content: string;
    createdAt: string;
  }
  
  interface AnnouncementsModalProps {
    show: boolean;
    onClose: () => void;
    announcements: Announcement[];
  }
  
  export default function AnnouncementsModal({ show, onClose, announcements }: AnnouncementsModalProps) {
    if (!show) {
      return null;
    }
  
    return (
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="announcements-modal-title"
        className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
        onClick={onClose}
      >
        <div
          className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-lg max-w-2xl w-full mx-4 max-h-[80vh] overflow-y-auto"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex justify-between items-center mb-4">
            <h3 id="announcements-modal-title" className="text-xl font-semibold">Announcements</h3>
            <button onClick={onClose} aria-label="Close announcements" className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 text-2xl">&times;</button>
          </div>
          <div className="space-y-4">
            {announcements.length > 0 ? (
              announcements.map((announcement) => (
              <div key={announcement._id} className="border-l-4 p-4 rounded-r-lg bg-gray-50 dark:bg-gray-700 border-blue-500">
                <h4 className="font-bold text-lg">{announcement.title}</h4>
                <p className="mt-1 text-gray-700 dark:text-gray-300">{announcement.content}</p>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
                  Posted on {new Date(announcement.createdAt).toLocaleDateString()}
                </p>
              </div>
              ))
            ) : (
              <div className="text-center py-8">
                <p className="text-gray-500 dark:text-gray-400">No new announcements at this time.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }
  