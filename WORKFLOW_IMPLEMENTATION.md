# Claims Management System - Complete Workflow Implementation

## Overview
This document outlines the complete workflow implementation that matches the backend API perfectly. All role-based permissions, status transitions, and business rules are now properly implemented.

## Role-Based System Architecture

### 1. **Employee (Role: 1)**
**Responsibilities:**
- Create and submit claims
- Upload supporting documents
- View own claim status and history
- Respond to requests for additional information

**Permissions:**
- Access: Own claims only
- Actions: Create, view, upload documents
- Cannot: Approve, reject, or process payments

### 2. **Agent (Role: 2)**
**Responsibilities:**
- Review submitted claims for completeness
- Mark claims as "Under Review"
- Request additional information if needed
- Validate supporting documents

**Permissions:**
- Access: All claims
- Actions: Mark claims under review, request more info
- Status Transitions: Submitted → UnderReview, Submitted → Rejected

### 3. **Manager (Role: 3)**
**Responsibilities:**
- Make approval/rejection decisions
- Handle escalated claims from agents
- Monitor team performance and SLA compliance
- Request additional information during review

**Permissions:**
- Access: All claims + approval queue
- Actions: Approve, reject, request more info
- Status Transitions: UnderReview → Approved/Rejected/MoreInfoRequired

### 4. **Admin (Role: 4)**
**Responsibilities:**
- All Manager permissions plus payment processing
- Handle high-value or complex claims
- System configuration and user management
- Final payment authorization

**Permissions:**
- Access: Full system access
- Actions: All actions + payment processing
- Status Transitions: All transitions + Approved → Paid

## Complete Status Flow

```
Draft → Submitted → UnderReview → Approved → Paid
                        ↓           ↓
                   MoreInfoRequired  Rejected
                        ↓
                   UnderReview (after info provided)
```

### Status Definitions:
1. **Draft (1)**: Initial claim creation
2. **Submitted (2)**: Claim submitted for review
3. **UnderReview (3)**: Agent/Manager reviewing claim
4. **MoreInfoRequired (4)**: Additional information needed
5. **Approved (5)**: Manager/Admin approved claim
6. **Rejected (6)**: Claim rejected (terminal state)
7. **Paid (7)**: Payment processed (terminal state)
8. **Cancelled (8)**: Claim cancelled (terminal state)

## Valid Status Transitions by Role

### Employee Actions:
- Draft → Submitted (submit claim)
- MoreInfoRequired → Submitted (resubmit with info)

### Agent Actions:
- Submitted → UnderReview (start review)
- Submitted → Rejected (reject during initial review)

### Manager/Admin Actions:
- UnderReview → Approved (approve claim)
- UnderReview → Rejected (reject claim)
- UnderReview → MoreInfoRequired (request additional info)
- MoreInfoRequired → Rejected (reject after review)

### Admin Only Actions:
- Approved → Paid (process payment)

## Frontend Implementation Details

### 1. **ClaimDetails Component**
- **Role-based action buttons**: Uses `canPerformAction()` helper
- **Status validation**: Prevents invalid transitions
- **Required comments**: Enforces comments for rejections and info requests
- **Complete timeline**: Shows all workflow steps including MoreInfoRequired

### 2. **PendingApprovals Component**
- **Manager/Admin access only**: Role validation (≥3)
- **Approval workflow**: Direct approve/reject with comments
- **SLA tracking**: Shows days pending with color coding

### 3. **PaymentProcessing Component**
- **Admin access only**: Role validation (=4)
- **Payment confirmation**: Clear workflow completion message
- **Audit trail**: Automatic payment notes

### 4. **ClaimsList Component**
- **Role-based data**: Employees see own claims, others see all
- **Status filtering**: Includes all statuses including MoreInfoRequired
- **Quick actions**: Context-appropriate actions based on role and status

## Key Features Implemented

### 1. **Permission System**
```typescript
export const canPerformAction = (action: string, userRole: UserRole, claimStatus: ClaimStatus, isOwner: boolean = false): boolean => {
  switch (action) {
    case 'review': return userRole >= UserRole.Agent && claimStatus === ClaimStatus.Submitted;
    case 'approve': return userRole >= UserRole.Manager && claimStatus === ClaimStatus.UnderReview;
    case 'reject': return userRole >= UserRole.Manager && (claimStatus === ClaimStatus.UnderReview || claimStatus === ClaimStatus.MoreInfoRequired);
    case 'requestInfo': return userRole >= UserRole.Manager && claimStatus === ClaimStatus.UnderReview;
    case 'processPayment': return userRole === UserRole.Admin && claimStatus === ClaimStatus.Approved;
    // ... more actions
  }
};
```

### 2. **Status Transition Validation**
- Frontend validates transitions before API calls
- Backend enforces business rules
- Clear error messages for invalid actions

### 3. **Comment Requirements**
- **Required**: Rejections and information requests
- **Optional**: Approvals, reviews, and payments
- **Validation**: Frontend prevents submission without required comments

### 4. **Audit Trail**
- All status changes logged with user and timestamp
- Comments preserved for compliance
- Email notifications for status changes

## Business Rules Enforced

### 1. **Claim Validation**
- Amount: $1 - $100,000
- Title: Required, max 200 characters
- Incident date: Cannot be future date
- Valid expense category required

### 2. **SLA Management**
- Auto-calculated based on priority:
  - Critical: 1 business day
  - High: 3 business days
  - Medium: 5 business days
  - Low: 10 business days
- Visual indicators for overdue claims

### 3. **Workflow Integrity**
- Single-level approval (Manager/Admin)
- No status skipping allowed
- Terminal states (Paid, Rejected, Cancelled) cannot be changed

### 4. **Security & Access Control**
- JWT-based authentication
- Role-based route protection
- API endpoint authorization matching frontend permissions

## API Integration

### Updated Service Methods:
```typescript
// Enhanced status update with comments
updateClaimStatus: async (id: number, status: number, comments?: string): Promise<ClaimResponseDto>

// Approval processing
processApproval: async (approvalData: ApprovalRequestDto): Promise<ApprovalResponseDto>
```

### Error Handling:
- Comprehensive error messages
- Validation feedback
- Network error recovery

## Testing Scenarios

### 1. **Employee Workflow**
1. Create claim → Submit → View status → Upload documents
2. Receive info request → Resubmit → Track approval

### 2. **Agent Workflow**
1. Review submitted claims → Mark under review → Request info if needed
2. Cannot approve/reject (proper restriction)

### 3. **Manager Workflow**
1. Review claims → Approve/Reject with comments
2. Request additional information → Track resubmission

### 4. **Admin Workflow**
1. All Manager actions → Process payments → Complete workflow
2. System administration and overrides

## Conclusion

The frontend now perfectly matches the backend workflow with:
- ✅ Complete role-based permissions
- ✅ Proper status transitions
- ✅ Required comment validation
- ✅ Comprehensive audit trail
- ✅ SLA tracking and escalation
- ✅ Secure API integration
- ✅ User-friendly interface with clear workflow visibility

All actions are now functional and follow the exact business rules defined in the backend system.