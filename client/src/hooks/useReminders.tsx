import { useState, useEffect } from 'react'
import { listReminders, deleteReminder, ReminderDTO } from '../utils/remindersApi'

export function useReminders() {
  const [reminders, setReminders] = useState<ReminderDTO[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const fetchReminders = async () => {
    try {
      setLoading(true)
      const data = await listReminders()
      setReminders(data)
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to load reminders')
    } finally {
      setLoading(false)
    }
  }

  const removeReminder = async (id: string) => {
    try {
      await deleteReminder(id)
      setReminders(prev => prev.filter(r => r._id !== id))
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to delete reminder')
    }
  }

  useEffect(() => {
    fetchReminders()
  }, [])

  return {
    reminders,
    loading,
    error,
    refetch: fetchReminders,
    removeReminder
  }
}
