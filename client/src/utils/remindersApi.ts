import api from './api';

export interface CreateReminderPayload {
  scheduledAt: string; // ISO
  channel?: 'email' | 'push';
  label?: string;
  tmdb?: {
    id: number;
    mediaType: 'movie' | 'tv';
    title: string;
  };
  showId?: string; // backend Show id if mapped
  timezone?: string;
  notes?: string;
}

export interface ReminderDTO {
  _id: string;
  userId: string;
  showId?: string | null;
  tmdb?: { id?: number | null; mediaType?: 'movie' | 'tv' | null; title?: string };
  label: string;
  scheduledAt: string;
  channel: 'email' | 'push';
  delivered: boolean;
  deliveredAt?: string | null;
  notes?: string;
  timezone?: string | null;
  createdAt: string;
  updatedAt: string;
}

export async function createReminder(payload: CreateReminderPayload) {
  const { data } = await api.post<{ message: string; reminder: ReminderDTO }>(`/reminders`, payload);
  return data.reminder;
}

export async function listReminders() {
  const { data } = await api.get<{ reminders: ReminderDTO[] }>(`/reminders`);
  return data.reminders;
}

export async function deleteReminder(id: string) {
  const { data } = await api.delete<{ message: string }>(`/reminders/${id}`);
  return data.message;
}
