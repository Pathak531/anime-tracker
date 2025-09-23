import { useState } from 'react'
import { useReminders } from '../hooks/useReminders'
import { Loader2, Calendar, Clock, Trash2, Bell, Mail, Smartphone } from 'lucide-react'

export default function Reminders() {
  const { reminders, loading, error, removeReminder } = useReminders()
  const [deletingId, setDeletingId] = useState<string | null>(null)

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this reminder?')) return

    try {
      setDeletingId(id)
      await removeReminder(id)
    } catch (err) {
      console.error('Failed to delete reminder:', err)
    } finally {
      setDeletingId(null)
    }
  }

  const getChannelIcon = (channel: string) => {
    switch (channel) {
      case 'email':
        return <Mail className="w-4 h-4" />
      case 'push':
        return <Smartphone className="w-4 h-4" />
      default:
        return <Bell className="w-4 h-4" />
    }
  }

  const formatDateTime = (dateString: string) => {
    const date = new Date(dateString)
    return {
      date: date.toLocaleDateString(),
      time: date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  }

  const isUpcoming = (scheduledAt: string) => {
    return new Date(scheduledAt) > new Date()
  }

  if (loading) {
    return (
      <div className="flex justify-center py-12">
        <Loader2 className="w-8 h-8 animate-spin" />
      </div>
    )
  }

  if (error) {
    return (
      <div className="card p-6 text-center">
        <p className="text-red-600">{error}</p>
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">My Reminders</h1>
        <p className="text-muted-foreground">
          Manage your episode and season reminders
        </p>
      </div>

      {reminders.length === 0 ? (
        <div className="card p-12 text-center">
          <Calendar className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
          <h3 className="text-xl font-semibold mb-2">No reminders yet</h3>
          <p className="text-muted-foreground mb-4">
            Set reminders for upcoming episodes and seasons from show detail pages
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {reminders.map((reminder) => {
            const { date, time } = formatDateTime(reminder.scheduledAt)
            const upcoming = isUpcoming(reminder.scheduledAt)

            return (
              <div key={reminder._id} className="card p-6">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="font-semibold text-lg">
                        {reminder.tmdb?.title || reminder.label}
                      </h3>
                      <div className="flex items-center gap-2">
                        {getChannelIcon(reminder.channel)}
                        <span className="text-sm text-muted-foreground capitalize">
                          {reminder.channel}
                        </span>
                      </div>
                      {reminder.delivered && (
                        <span className="text-xs bg-green-100 text-green-800 px-2 py-1 rounded">
                          Delivered
                        </span>
                      )}
                      {!reminder.delivered && upcoming && (
                        <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded">
                          Upcoming
                        </span>
                      )}
                      {!reminder.delivered && !upcoming && (
                        <span className="text-xs bg-orange-100 text-orange-800 px-2 py-1 rounded">
                          Overdue
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-4 text-sm text-muted-foreground mb-3">
                      <div className="flex items-center gap-1">
                        <Calendar className="w-4 h-4" />
                        <span>{date}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Clock className="w-4 h-4" />
                        <span>{time}</span>
                      </div>
                      {reminder.timezone && (
                        <span className="text-xs">({reminder.timezone})</span>
                      )}
                    </div>

                    {reminder.notes && (
                      <p className="text-sm text-muted-foreground mb-3">
                        {reminder.notes}
                      </p>
                    )}

                    <div className="text-xs text-muted-foreground">
                      Created {new Date(reminder.createdAt).toLocaleDateString()}
                      {reminder.deliveredAt && (
                        <span className="ml-2">
                          • Delivered {new Date(reminder.deliveredAt).toLocaleDateString()}
                        </span>
                      )}
                    </div>
                  </div>

                  <button
                    onClick={() => handleDelete(reminder._id)}
                    disabled={deletingId === reminder._id}
                    className="text-red-600 hover:text-red-800 p-2 hover:bg-red-50 rounded transition-colors disabled:opacity-50"
                    title="Delete reminder"
                  >
                    {deletingId === reminder._id ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Trash2 className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
