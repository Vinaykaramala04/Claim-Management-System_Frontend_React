// Enums matching backend
export const ClaimStatus = {
  Draft: 1,
  Submitted: 2,
  UnderReview: 3,
  MoreInfoRequired: 4,
  Approved: 5,
  Rejected: 6,
  Paid: 7,
  Cancelled: 8
} as const;

export const ClaimType = {
  Health: 1,
  Auto: 2,
  Property: 3,
  Life: 4,
  Disability: 5,
  Travel: 6,
  Medical: 7
} as const;

export const Priority = {
  Low: 1,
  Medium: 2,
  High: 3,
  Critical: 4
} as const;

export const ApprovalStatus = {
  Pending: 1,
  Approved: 2,
  Rejected: 3
} as const;

export const NotificationType = {
  ClaimSubmitted: 1,
  ClaimApproved: 2,
  ClaimRejected: 3,
  ClaimPaid: 4,
  ApprovalRequired: 5,
  SLABreach: 6,
  DocumentRequired: 7,
  ClaimUpdate: 8
} as const;

export const UserRole = {
  Employee: 1,
  Agent: 2,
  Manager: 3,
  Admin: 4
} as const;

export type ClaimStatus = typeof ClaimStatus[keyof typeof ClaimStatus];
export type ClaimType = typeof ClaimType[keyof typeof ClaimType];
export type Priority = typeof Priority[keyof typeof Priority];
export type ApprovalStatus = typeof ApprovalStatus[keyof typeof ApprovalStatus];
export type NotificationType = typeof NotificationType[keyof typeof NotificationType];
export type UserRole = typeof UserRole[keyof typeof UserRole];

// Helper functions for enum display
export const getClaimStatusText = (status: ClaimStatus): string => {
  switch (status) {
    case ClaimStatus.Draft: return 'Draft';
    case ClaimStatus.Submitted: return 'Submitted';
    case ClaimStatus.UnderReview: return 'Under Review';
    case ClaimStatus.MoreInfoRequired: return 'More Info Required';
    case ClaimStatus.Approved: return 'Approved';
    case ClaimStatus.Rejected: return 'Rejected';
    case ClaimStatus.Paid: return 'Paid';
    case ClaimStatus.Cancelled: return 'Cancelled';
    default: return 'Unknown';
  }
};

// Workflow step helpers
export const getWorkflowSteps = (userRole: UserRole) => {
  const baseSteps = [
    { key: 'draft', title: 'Draft', description: 'Create claim' },
    { key: 'submitted', title: 'Submitted', description: 'Awaiting review' },
  ];
  
  if (userRole >= UserRole.Agent) {
    baseSteps.push({ key: 'review', title: 'Under Review', description: 'Agent reviewing' });
  }
  
  if (userRole >= UserRole.Manager) {
    baseSteps.push({ key: 'approval', title: 'Approval', description: 'Manager decision' });
  }
  
  if (userRole === UserRole.Admin) {
    baseSteps.push({ key: 'payment', title: 'Payment', description: 'Admin processing' });
  }
  
  return baseSteps;
};

export const getNextPossibleStatuses = (currentStatus: ClaimStatus, userRole: UserRole): ClaimStatus[] => {
  switch (currentStatus) {
    case ClaimStatus.Draft:
      return [ClaimStatus.Submitted];
    case ClaimStatus.Submitted:
      return userRole >= UserRole.Agent ? [ClaimStatus.UnderReview, ClaimStatus.Rejected] : [];
    case ClaimStatus.UnderReview:
      return userRole >= UserRole.Manager ? [ClaimStatus.Approved, ClaimStatus.Rejected, ClaimStatus.MoreInfoRequired] : [];
    case ClaimStatus.Approved:
      return userRole === UserRole.Admin ? [ClaimStatus.Paid] : [];
    case ClaimStatus.MoreInfoRequired:
      return [ClaimStatus.UnderReview, ClaimStatus.Rejected];
    default:
      return [];
  }
};

// Role-based action permissions
export const canPerformAction = (action: string, userRole: UserRole, claimStatus: ClaimStatus, isOwner: boolean = false): boolean => {
  switch (action) {
    case 'review':
      return userRole >= UserRole.Agent && claimStatus === ClaimStatus.Submitted;
    case 'approve':
      return userRole >= UserRole.Manager && claimStatus === ClaimStatus.UnderReview;
    case 'reject':
      // Backend allows Agent to reject from Submitted, Manager from UnderReview/MoreInfoRequired
      return (userRole >= UserRole.Agent && claimStatus === ClaimStatus.Submitted) ||
             (userRole >= UserRole.Manager && (claimStatus === ClaimStatus.UnderReview || claimStatus === ClaimStatus.MoreInfoRequired));
    case 'requestInfo':
      return userRole >= UserRole.Manager && claimStatus === ClaimStatus.UnderReview;
    case 'processPayment':
      return userRole === UserRole.Admin && claimStatus === ClaimStatus.Approved;
    case 'resubmit':
      return isOwner && claimStatus === ClaimStatus.MoreInfoRequired;
    case 'uploadDocument':
      return isOwner || userRole >= UserRole.Agent;
    case 'addComment':
      return userRole >= UserRole.Agent || isOwner;
    default:
      return false;
  }
};

export const getClaimTypeText = (type: ClaimType): string => {
  switch (type) {
    case ClaimType.Health: return 'Health Insurance';
    case ClaimType.Auto: return 'Auto Insurance';
    case ClaimType.Property: return 'Property Insurance';
    case ClaimType.Life: return 'Life Insurance';
    case ClaimType.Disability: return 'Disability Insurance';
    case ClaimType.Travel: return 'Travel Insurance';
    case ClaimType.Medical: return 'Medical Expenses';
    default: return 'Unknown';
  }
};

export const getPriorityText = (priority: Priority): string => {
  switch (priority) {
    case Priority.Low: return 'Low';
    case Priority.Medium: return 'Medium';
    case Priority.High: return 'High';
    case Priority.Critical: return 'Critical';
    default: return 'Unknown';
  }
};

export const getStatusColor = (status: ClaimStatus): string => {
  switch (status) {
    case ClaimStatus.Draft: return 'default';
    case ClaimStatus.Submitted: return 'blue';
    case ClaimStatus.UnderReview: return 'orange';
    case ClaimStatus.MoreInfoRequired: return 'purple';
    case ClaimStatus.Approved: return 'green';
    case ClaimStatus.Rejected: return 'red';
    case ClaimStatus.Paid: return 'cyan';
    case ClaimStatus.Cancelled: return 'volcano';
    default: return 'default';
  }
};

export const getPriorityColor = (priority: Priority): string => {
  switch (priority) {
    case Priority.Low: return 'green';
    case Priority.Medium: return 'blue';
    case Priority.High: return 'orange';
    case Priority.Critical: return 'red';
    default: return 'green';
  }
};

export const getUserRoleText = (role: UserRole): string => {
  switch (role) {
    case UserRole.Employee: return 'Employee';
    case UserRole.Agent: return 'Agent';
    case UserRole.Manager: return 'Manager';
    case UserRole.Admin: return 'Admin';
    default: return 'Unknown';
  }
};

export const getApprovalStatusText = (status: ApprovalStatus): string => {
  switch (status) {
    case ApprovalStatus.Pending: return 'Pending';
    case ApprovalStatus.Approved: return 'Approved';
    case ApprovalStatus.Rejected: return 'Rejected';
    default: return 'Unknown';
  }
};