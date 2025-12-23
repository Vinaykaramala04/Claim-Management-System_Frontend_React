import { api } from './apiClient';
import { CLAIM_ENDPOINTS } from '../constants/apiEndpoints';
import type { ClaimCreateDto, ClaimResponseDto, UpdateStatusRequest } from '../types/claim.types';

export const claimService = {
  // Create new claim
  createClaim: async (claimData: ClaimCreateDto): Promise<ClaimResponseDto> => {
    return api.post<ClaimResponseDto>(CLAIM_ENDPOINTS.CREATE, claimData);
  },

  // Get claim by ID
  getClaimById: async (id: number): Promise<ClaimResponseDto> => {
    return api.get<ClaimResponseDto>(CLAIM_ENDPOINTS.GET_BY_ID(id));
  },

  // Get claim by number
  getClaimByNumber: async (claimNumber: string): Promise<ClaimResponseDto> => {
    return api.get<ClaimResponseDto>(CLAIM_ENDPOINTS.GET_BY_NUMBER(claimNumber));
  },

  // Get my claims
  getMyClaims: async (): Promise<ClaimResponseDto[]> => {
    return api.get<ClaimResponseDto[]>(CLAIM_ENDPOINTS.GET_MY_CLAIMS);
  },

  // Get claims by status
  getClaimsByStatus: async (status: number): Promise<ClaimResponseDto[]> => {
    return api.get<ClaimResponseDto[]>(CLAIM_ENDPOINTS.GET_BY_STATUS(status));
  },

  // Update claim status
  updateClaimStatus: async (id: number, status: number, comments?: string): Promise<ClaimResponseDto> => {
    return api.put<ClaimResponseDto>(CLAIM_ENDPOINTS.UPDATE_STATUS(id), { status, comments });
  },

  // Get pending approvals
  getPendingApprovals: async (): Promise<ClaimResponseDto[]> => {
    return api.get<ClaimResponseDto[]>(CLAIM_ENDPOINTS.GET_PENDING_APPROVALS);
  },

  // Search claims by number (for search functionality)
  searchClaimByNumber: async (claimNumber: string): Promise<ClaimResponseDto | null> => {
    try {
      return await api.get<ClaimResponseDto>(CLAIM_ENDPOINTS.GET_BY_NUMBER(claimNumber));
    } catch (error) {
      return null; // Return null if not found
    }
  },
};