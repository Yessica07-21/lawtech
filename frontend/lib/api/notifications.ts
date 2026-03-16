import { apiClient } from './client';
import { Notification } from '@/lib/types';

export interface NotificationStats {
  count: number;
}

export { type Notification };

/**
 * Get all notifications for current user
 */
export async function getNotifications(unreadOnly = false): Promise<Notification[]> {
  const response = await apiClient.get<Notification[]>('/notifications', {
    params: { unreadOnly: unreadOnly ? 'true' : 'false' },
  });
  return response.data;
}

/**
 * Get unread notification count
 */
export async function getUnreadCount(): Promise<NotificationStats> {
  const response = await apiClient.get<NotificationStats>('/notifications/unread-count');
  return response.data;
}

/**
 * Mark notification as read
 */
export async function markAsRead(notificationId: string): Promise<Notification> {
  const response = await apiClient.patch<Notification>(`/notifications/${notificationId}/read`);
  return response.data;
}

/**
 * Mark all notifications as read
 */
export async function markAllAsRead(): Promise<void> {
  await apiClient.post('/notifications/mark-all-read');
}

/**
 * Create SSE connection for real-time notifications
 */
export function createNotificationStream(onNotification: (notification: Notification) => void): EventSource {
  const token = localStorage.getItem('access_token');
  const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000/api/v1';

  // Pass token as query parameter since EventSource doesn't support headers
  const url = `${API_BASE_URL}/notifications/stream?token=${encodeURIComponent(token || '')}`;

  const eventSource = new EventSource(url);

  eventSource.onmessage = (event) => {
    try {
      const notification = JSON.parse(event.data);
      onNotification(notification);
    } catch (error) {
      console.error('Error parsing notification:', error);
    }
  };

  eventSource.onerror = (error) => {
    console.error('SSE error:', error);
  };

  return eventSource;
}
