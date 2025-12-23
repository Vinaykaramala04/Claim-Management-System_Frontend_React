import { api } from './apiClient';
import { APPROVAL_ENDPOINTS, CLAIM_ENDPOINTS } from '../constants/apiEndpoints';
import { ApprovalStatus } from '../types/enums';
import type { ClaimResponseDto } from '../types/claim.types';

export interface ApprovalRequestDto {
  claimId: number;
  status: ApprovalStatus;
  comments?: string;
}

export interface ApprovalResponseDto {
  approvalId: number;
  claimId: number;
  approverId: number;
  status: ApprovalStatus;
  comments: string;
  approvedAt: string;
  approverName: string;
}

export const approvalService = {
  // Process approval
  processApproval: async (approvalData: ApprovalRequestDto): Promise<ApprovalResponseDto> => {
    return api.post<ApprovalResponseDto>(APPROVAL_ENDPOINTS.CREATE, approvalData);
  },

  // Get pending approvals
  getPendingApprovals: async (): Promise<ClaimResponseDto[]> => {
    return api.get<ClaimResponseDto[]>(CLAIM_ENDPOINTS.GET_PENDING_APPROVALS);
  },

  // Get approvals by claim ID
  getApprovalsByClaimId: async (claimId: number): Promise<ApprovalResponseDto[]> => {
    return api.get<ApprovalResponseDto[]>(APPROVAL_ENDPOINTS.GET_BY_CLAIM(claimId));
  },
};