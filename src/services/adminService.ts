import { api } from './apiClient';
import { ADMIN_ENDPOINTS } from '../constants/apiEndpoints';

export const adminService = {
  // Seed categories
  seedCategories: async (): Promise<{ message: string; count: number }> => {
    return api.post<{ message: string; count: number }>(ADMIN_ENDPOINTS.SEED_CATEGORIES, {});
  },

  // Seed users
  seedUsers: async (): Promise<{ message: string; created: number; total: number }> => {
    return api.post<{ message: string; created: number; total: number }>(ADMIN_ENDPOINTS.SEED_USERS, {});
  },

  // Get system stats
  getSystemStats: async (): Promise<any> => {
    return api.get<any>(ADMIN_ENDPOINTS.SYSTEM_STATS);
  },
};