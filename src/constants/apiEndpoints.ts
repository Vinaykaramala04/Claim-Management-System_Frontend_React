// API Base URL
export const API_BASE_URL = 'https://localhost:7232/api';

// Authentication Endpoints
export const AUTH_ENDPOINTS = {
  LOGIN: '/Auth/login',
  VALIDATE_TOKEN: '/Auth/validate-token',
} as const;

// Claim Endpoints
export const CLAIM_ENDPOINTS = {
  CREATE: '/Claim',
  GET_BY_ID: (id: number) => `/Claim/${id}`,
  GET_BY_NUMBER: (claimNumber: string) => `/Claim/number/${claimNumber}`,
  GET_MY_CLAIMS: '/Claim/my-claims',
  GET_BY_STATUS: (status: number) => `/Claim/status/${status}`,
  UPDATE_STATUS: (id: number) => `/Claim/${id}/status`,
  GET_PENDING_APPROVALS: '/Claim/pending-approvals',
} as const;

// Claim Approval Endpoints
export const APPROVAL_ENDPOINTS = {
  CREATE: '/ClaimApproval',
  GET_PENDING: '/ClaimApproval/pending',
  GET_BY_CLAIM: (claimId: number) => `/ClaimApproval/claim/${claimId}`,
} as const;

// Claim Comment Endpoints
export const COMMENT_ENDPOINTS = {
  CREATE: '/ClaimComment',
  GET_BY_CLAIM: (claimId: number) => `/ClaimComment/claim/${claimId}`,
  DELETE: (id: number) => `/ClaimComment/${id}`,
} as const;

// Claim Document Endpoints
export const DOCUMENT_ENDPOINTS = {
  UPLOAD: '/ClaimDocument/upload',
  GET_BY_CLAIM: (claimId: number) => `/ClaimDocument/claim/${claimId}`,
  DOWNLOAD: (id: number) => `/ClaimDocument/${id}/download`,
  DELETE: (id: number) => `/ClaimDocument/${id}`,
} as const;

// Dashboard Endpoints
export const DASHBOARD_ENDPOINTS = {
  GET_STATS: '/Dashboard/stats',
  GET_ANALYTICS: '/Dashboard/analytics',
  GET_USER_STATS: (userId: number) => `/Dashboard/user-stats/${userId}`,
  GET_RECENT_CLAIMS: '/Dashboard/recent-claims',
} as const;

// Expense Category Endpoints
export const CATEGORY_ENDPOINTS = {
  GET_ALL: '/ExpenseCategory',
  CREATE: '/ExpenseCategory',
  GET_ACTIVE: '/ExpenseCategory/active',
  GET_BY_ID: (id: number) => `/ExpenseCategory/${id}`,
  UPDATE: (id: number) => `/ExpenseCategory/${id}`,
} as const;

// Notification Endpoints
export const NOTIFICATION_ENDPOINTS = {
  GET_ALL: '/Notification',
  GET_UNREAD: '/Notification/unread',
  MARK_READ: (id: number) => `/Notification/${id}/read`,
  MARK_ALL_READ: '/Notification/mark-all-read',
  DELETE: (id: number) => `/Notification/${id}`,
} as const;

// User Endpoints
export const USER_ENDPOINTS = {
  GET_ALL: '/User',
  CREATE: '/User',
  GET_BY_ID: (id: number) => `/User/${id}`,
  UPDATE: (id: number) => `/User/${id}`,
  DELETE: (id: number) => `/User/${id}`,
} as const;

// Admin Endpoints
export const ADMIN_ENDPOINTS = {
  SEED_CATEGORIES: '/Admin/seed-categories',
  SEED_USERS: '/Admin/seed-users',
  SYSTEM_STATS: '/Admin/system-stats',
} as const;

// System Endpoints
export const SYSTEM_ENDPOINTS = {
  TEST: '/test',
  SWAGGER_TEST: '/swagger-test',
  HEALTH: '/health',
} as const;