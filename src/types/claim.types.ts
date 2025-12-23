import { ClaimStatus, ClaimType, Priority } from './enums';

// Claim Create DTO
export interface ClaimCreateDto {
  claimType: ClaimType;
  categoryId: number;
  title: string;
  description: string;
  amount: number;
  priority: Priority;
  incidentDate: string;
  status?: number;
}

// Claim Response DTO
export interface ClaimResponseDto {
  claimId: number;
  claimNumber: string;
  claimType: ClaimType;
  categoryName: string;
  title: string;
  description: string;
  amount: number;
  status: ClaimStatus;
  priority: Priority;
  incidentDate?: string;
  submittedAt?: string;
  approvedAt?: string;
  rejectedAt?: string;
  paidAt?: string;
  slaDate?: string;
  isEscalated: boolean;
  userName: string;
  userId: number;
  documentCount: number;
  statusComments?: string;
  lastStatusChangeDate?: string;
  lastStatusChangedBy?: string;
}

// Claim Update DTO
export interface ClaimUpdateDto {
  title?: string;
  description?: string;
  amount?: number;
  priority?: Priority;
  incidentDate?: string;
}

// Claim List DTO
export interface ClaimListDto {
  claimId: number;
  claimNumber: string;
  title: string;
  amount: number;
  status: ClaimStatus;
  priority: Priority;
  submittedAt: string;
  userName: string;
}

// Update Status Request
export interface UpdateStatusRequest {
  status: ClaimStatus;
  comments?: string;
}

// Claims State
export interface ClaimsState {
  claims: ClaimResponseDto[];
  currentClaim: ClaimResponseDto | null;
  myClaims: ClaimResponseDto[];
  pendingApprovals: ClaimResponseDto[];
  loading: boolean;
  error: string | null;
  totalCount: number;
  currentPage: number;
  pageSize: number;
}

// Claim Filters
export interface ClaimFilters {
  status?: ClaimStatus;
  claimType?: ClaimType;
  priority?: Priority;
  dateFrom?: string;
  dateTo?: string;
  amountFrom?: number;
  amountTo?: number;
  searchTerm?: string;
}