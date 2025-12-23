import { api } from './apiClient';
import { DASHBOARD_ENDPOINTS } from '../constants/apiEndpoints';
import type { ClaimResponseDto } from '../types/claim.types';

export interface DashboardStats {
  totalClaims: number;
  pendingClaims: number;
  submittedClaims: number;
  underReviewClaims: number;
  draftClaims: number;
  approvedClaims: number;
  rejectedClaims: number;
  paidClaims: number;
  totalAmount: number;
  approvedAmount: number;
  pendingApprovals: number;
  pendingPayments: number;
  approvedToday: number;
  overdueClaims: number;
}

export interface ClaimAnalytics {
  totalClaims: number;
  approvedClaims: number;
  pendingClaims: number;
  rejectedClaims: number;
  totalAmount: number;
  approvedAmount: number;
  totalUsers: number;
  claimsByCategory: Array<{
    category: string;
    count: number;
    percentage: number;
  }>;
  claimsByStatus: Array<{
    status: string;
    count: number;
    percentage: number;
  }>;
  monthlyTrends: Array<{
    month: string;
    claims: number;
    amount: number;
  }>;
  topUsers: Array<{
    userName: string;
    claimCount: number;
    totalAmount: number;
  }>;
}

export interface UserStats {
  userId: number;
  totalClaims: number;
  pendingClaims: number;
  approvedClaims: number;
  rejectedClaims: number;
  totalAmount: number;
  avgClaimAmount: number;
}

export const dashboardService = {
  // Get dashboard statistics
  getStats: async (): Promise<DashboardStats> => {
    return api.get<DashboardStats>(DASHBOARD_ENDPOINTS.GET_STATS);
  },

  // Get analytics data
  getAnalytics: async (): Promise<ClaimAnalytics> => {
    return api.get<ClaimAnalytics>(DASHBOARD_ENDPOINTS.GET_ANALYTICS);
  },

  // Get user statistics
  getUserStats: async (userId: number): Promise<UserStats> => {
    return api.get<UserStats>(DASHBOARD_ENDPOINTS.GET_USER_STATS(userId));
  },

  // Get recent claims
  getRecentClaims: async (): Promise<ClaimResponseDto[]> => {
    return api.get<ClaimResponseDto[]>(DASHBOARD_ENDPOINTS.GET_RECENT_CLAIMS);
  },
};