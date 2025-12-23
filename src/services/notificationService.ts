import { api } from './apiClient';
import { NOTIFICATION_ENDPOINTS } from '../constants/apiEndpoints';
import type { NotificationType } from '../types/enums';

export interface NotificationResponseDto {
  notificationId: number;
  userId: number;
  type: NotificationType;
  title: string;
  message: string;
  isRead: boolean;
  createdAt: string;
  claimId?: number;
}

export const notificationService = {
  // Get all notifications
  getAllNotifications: async (): Promise<NotificationResponseDto[]> => {
    return api.get<NotificationResponseDto[]>(NOTIFICATION_ENDPOINTS.GET_ALL);
  },

  // Get unread notifications
  getUnreadNotifications: async (): Promise<NotificationResponseDto[]> => {
    return api.get<NotificationResponseDto[]>(NOTIFICATION_ENDPOINTS.GET_UNREAD);
  },

  // Mark notification as read
  markAsRead: async (id: number): Promise<void> => {
    return api.put(NOTIFICATION_ENDPOINTS.MARK_READ(id));
  },

  // Mark all notifications as read
  markAllAsRead: async (): Promise<void> => {
    return api.put(NOTIFICATION_ENDPOINTS.MARK_ALL_READ);
  },

  // Delete notification
  deleteNotification: async (id: number): Promise<void> => {
    return api.delete(NOTIFICATION_ENDPOINTS.DELETE(id));
  },
};