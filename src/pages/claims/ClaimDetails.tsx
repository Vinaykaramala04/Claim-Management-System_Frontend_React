import React, { useEffect, useState } from 'react';
import { Card, Typography, Spin, Descriptions, Tag, Button, Row, Col, Space, Modal, Input, message, Alert, Timeline } from 'antd';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { ArrowLeftOutlined, CheckCircleOutlined, CloseCircleOutlined, EditOutlined, DollarOutlined, InfoCircleOutlined } from '@ant-design/icons';
import type { RootState, AppDispatch } from '../../store/store';
import { fetchClaimByIdAsync } from '../../store/slices/claimsSlice';
import { getClaimStatusText, getClaimTypeText, getPriorityText, getStatusColor, ClaimStatus, ApprovalStatus, canPerformAction, UserRole } from '../../types/enums';
import { DocumentUpload } from '../../components/claims/DocumentUpload';
import { claimService } from '../../services/claimService';
import { processApprovalAsync } from '../../store/slices/approvalsSlice';

const { TextArea } = Input;
const { Title } = Typography;

export const ClaimDetails: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch<AppDispatch>();
  const { currentClaim, loading } = useSelector((state: RootState) => state.claims);
  const { user } = useSelector((state: RootState) => state.auth);
  const [actionModalVisible, setActionModalVisible] = useState(false);
  const [actionType, setActionType] = useState<'approve' | 'reject' | 'review' | 'payment' | 'requestInfo'>('approve');
  const [comments, setComments] = useState('');
  const [processing, setProcessing] = useState(false);
  
  // Check if this is from approvals page
  const fromApprovals = location.pathname.includes('/approvals/');
  const suggestedAction = new URLSearchParams(location.search).get('action');

  useEffect(() => {
    if (id && !isNaN(parseInt(id))) {
      dispatch(fetchClaimByIdAsync(parseInt(id)));
    }
  }, [dispatch, id]);

  useEffect(() => {
    if (suggestedAction && currentClaim) {
      if (suggestedAction === 'approve') {
        showActionModal('approve');
      } else if (suggestedAction === 'reject') {
        showActionModal('reject');
      }
    }
  }, [suggestedAction, currentClaim]);

  const showActionModal = (action: 'approve' | 'reject' | 'review' | 'payment' | 'requestInfo') => {
    setActionType(action);
    setComments('');
    setActionModalVisible(true);
  };

  const handleAction = async () => {
    if (!currentClaim) return;
    
    // Validate required comments
    if ((actionType === 'reject' || actionType === 'requestInfo') && !comments.trim()) {
      message.error(`${actionType === 'reject' ? 'Rejection reason' : 'Information request'} is required`);
      return;
    }
    
    try {
      setProcessing(true);
      
      if (actionType === 'approve' || (actionType === 'reject' && userRole >= 3)) {
        // Use Approval API for Manager/Admin approvals and rejections from UnderReview
        const status = actionType === 'approve' ? ApprovalStatus.Approved : ApprovalStatus.Rejected;
        await dispatch(processApprovalAsync({ 
          claimId: currentClaim.claimId, 
          status, 
          comments: comments.trim() || undefined 
        })).unwrap();
        message.success(`Claim ${actionType}d successfully`);
      } else if (actionType === 'reject' && userRole === 2) {
        // Use Claim Status API for Agent rejections from Submitted
        await claimService.updateClaimStatus(currentClaim.claimId, ClaimStatus.Rejected, comments.trim() || undefined);
        message.success('Claim rejected successfully');
      } else if (actionType === 'review') {
        await claimService.updateClaimStatus(currentClaim.claimId, ClaimStatus.UnderReview, comments.trim() || undefined);
        message.success('Claim marked as under review');
      } else if (actionType === 'requestInfo') {
        await claimService.updateClaimStatus(currentClaim.claimId, ClaimStatus.MoreInfoRequired, comments.trim() || undefined);
        message.success('Additional information requested');
      } else if (actionType === 'payment') {
        await claimService.updateClaimStatus(currentClaim.claimId, ClaimStatus.Paid, comments.trim() || undefined);
        message.success('Payment processed successfully');
      }
      
      setActionModalVisible(false);
      dispatch(fetchClaimByIdAsync(currentClaim.claimId));
      
      if (fromApprovals) {
        navigate('/approvals');
      }
    } catch (error: any) {
      message.error(error || 'Failed to process action');
    } finally {
      setProcessing(false);
    }
  };

  // Role-based permissions using the new helper function
  const userRole = user?.role as UserRole;
  const isOwner = user?.userId === currentClaim?.userId;
  
  const canReview = canPerformAction('review', userRole, currentClaim?.status as ClaimStatus, isOwner);
  const canApprove = canPerformAction('approve', userRole, currentClaim?.status as ClaimStatus, isOwner);
  const canReject = canPerformAction('reject', userRole, currentClaim?.status as ClaimStatus, isOwner);
  const canRequestInfo = canPerformAction('requestInfo', userRole, currentClaim?.status as ClaimStatus, isOwner);
  const canProcessPayment = canPerformAction('processPayment', userRole, currentClaim?.status as ClaimStatus, isOwner);
  const canResubmit = canPerformAction('resubmit', userRole, currentClaim?.status as ClaimStatus, isOwner);

  if (loading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '60vh' }}>
        <Spin size="large" />
      </div>
    );
  }

  if (!currentClaim) {
    return (
      <div>
        <Button icon={<ArrowLeftOutlined />} onClick={() => navigate(-1)} style={{ marginBottom: 16 }}>
          Back
        </Button>
        <Card>
          <p>Claim not found</p>
        </Card>
      </div>
    );
  }

  return (
    <div>
      <Button icon={<ArrowLeftOutlined />} onClick={() => navigate(-1)} style={{ marginBottom: 16 }}>
        Back
      </Button>
      
      <div style={{ marginBottom: 24 }}>
        <Title level={2} style={{ marginBottom: 0 }}>Claim Details</Title>
        <p style={{ color: '#666' }}>Claim #{currentClaim.claimNumber}</p>
      </div>

      <Row gutter={[24, 24]}>
        <Col xs={24} lg={16}>
          <Card title="Claim Information" style={{ marginBottom: 24 }}>
            <Descriptions column={2} bordered>
              <Descriptions.Item label="Claim Number">{currentClaim.claimNumber}</Descriptions.Item>
              <Descriptions.Item label="Status">
                <Tag color={getStatusColor(currentClaim.status)}>
                  {getClaimStatusText(currentClaim.status)}
                </Tag>
              </Descriptions.Item>
              <Descriptions.Item label="Title">{currentClaim.title}</Descriptions.Item>
              <Descriptions.Item label="Type">{getClaimTypeText(currentClaim.claimType)}</Descriptions.Item>
              <Descriptions.Item label="Category">{currentClaim.categoryName}</Descriptions.Item>
              <Descriptions.Item label="Priority">{getPriorityText(currentClaim.priority)}</Descriptions.Item>
              <Descriptions.Item label="Amount">${currentClaim.amount.toFixed(2)}</Descriptions.Item>
              <Descriptions.Item label="Submitted By">{currentClaim.userName}</Descriptions.Item>
              <Descriptions.Item label="Incident Date">
                {currentClaim.incidentDate ? new Date(currentClaim.incidentDate).toLocaleDateString() : 'N/A'}
              </Descriptions.Item>
              <Descriptions.Item label="Submitted At">
                {currentClaim.submittedAt ? new Date(currentClaim.submittedAt).toLocaleDateString() : 'Draft'}
              </Descriptions.Item>
              {currentClaim.approvedAt && (
                <Descriptions.Item label="Approved At">
                  {new Date(currentClaim.approvedAt).toLocaleDateString()}
                </Descriptions.Item>
              )}
              {currentClaim.paidAt && (
                <Descriptions.Item label="Paid At">
                  {new Date(currentClaim.paidAt).toLocaleDateString()}
                </Descriptions.Item>
              )}
              <Descriptions.Item label="Description" span={2}>
                {currentClaim.description}
              </Descriptions.Item>
            </Descriptions>
          </Card>
          
          {/* Rejection Reason */}
          {currentClaim.status === ClaimStatus.Rejected && currentClaim.statusComments && (
            <Card title="Rejection Reason" style={{ marginBottom: 24 }}>
              <Alert
                message="Claim Rejected"
                description={
                  <div>
                    <p style={{ marginBottom: 8 }}>{currentClaim.statusComments}</p>
                    <small style={{ color: '#666' }}>
                      Rejected by {currentClaim.lastStatusChangedBy} on {' '}
                      {currentClaim.lastStatusChangeDate ? new Date(currentClaim.lastStatusChangeDate).toLocaleDateString() : 'N/A'}
                    </small>
                  </div>
                }
                type="error"
                showIcon
              />
            </Card>
          )}
        </Col>
        
        <Col xs={24} lg={8}>
          {/* Action Panel */}
          <Card title="Actions" style={{ marginBottom: 24 }}>
            <Space direction="vertical" style={{ width: '100%' }}>
              {/* Agent Actions */}
              {canReview && (
                <Button 
                  type="primary" 
                  icon={<EditOutlined />} 
                  block
                  onClick={() => showActionModal('review')}
                >
                  Mark Under Review
                </Button>
              )}
              
              {/* Employee Resubmit Action */}
              {canResubmit && (
                <Button 
                  type="primary" 
                  icon={<EditOutlined />} 
                  block
                  onClick={() => showActionModal('review')}
                  style={{ backgroundColor: '#1890ff', borderColor: '#1890ff' }}
                >
                  Resubmit Claim
                </Button>
              )}
              
              {/* Manager/Admin Approval Actions */}
              {canApprove && (
                <Button 
                  type="primary" 
                  icon={<CheckCircleOutlined />} 
                  block
                  onClick={() => showActionModal('approve')}
                >
                  Approve Claim
                </Button>
              )}
              
              {canReject && (
                <Button 
                  danger 
                  icon={<CloseCircleOutlined />} 
                  block
                  onClick={() => showActionModal('reject')}
                >
                  Reject Claim
                </Button>
              )}
              
              {canRequestInfo && (
                <Button 
                  type="default" 
                  icon={<InfoCircleOutlined />} 
                  block
                  onClick={() => showActionModal('requestInfo')}
                  style={{ borderColor: '#faad14', color: '#faad14' }}
                >
                  Request More Info
                </Button>
              )}
              
              {/* Admin Payment Processing */}
              {canProcessPayment && (
                <Button 
                  type="primary" 
                  icon={<DollarOutlined />} 
                  block
                  onClick={() => showActionModal('payment')}
                  style={{ backgroundColor: '#52c41a', borderColor: '#52c41a' }}
                >
                  Process Payment
                </Button>
              )}
              
              {/* No actions available */}
              {!canReview && !canApprove && !canReject && !canRequestInfo && !canProcessPayment && !canResubmit && (
                <Alert
                  message="No Actions Available"
                  description={isOwner ? "You can view your claim status and add documents." : "This claim is in a status that doesn't require your action."}
                  type="info"
                  showIcon
                />
              )}
            </Space>
          </Card>
          
          {/* Documents */}
          <Card title="Documents" style={{ marginBottom: 24 }}>
            <DocumentUpload claimId={currentClaim.claimId} />
            <p style={{ color: '#999', marginTop: 8 }}>Documents: {currentClaim.documentCount}</p>
          </Card>
          
          {/* Workflow Status */}
          <Card title="Workflow Status">
            <Timeline>
              <Timeline.Item color={currentClaim.status >= ClaimStatus.Draft ? 'green' : 'gray'}>
                Draft Created
              </Timeline.Item>
              <Timeline.Item color={currentClaim.status >= ClaimStatus.Submitted ? 'green' : 'gray'}>
                Submitted for Review
              </Timeline.Item>
              <Timeline.Item color={currentClaim.status >= ClaimStatus.UnderReview ? 'green' : 'gray'}>
                Under Review
              </Timeline.Item>
              {currentClaim.status === ClaimStatus.MoreInfoRequired && (
                <Timeline.Item color="orange">
                  More Information Required
                </Timeline.Item>
              )}
              <Timeline.Item color={
                currentClaim.status === ClaimStatus.Approved ? 'green' : 
                currentClaim.status === ClaimStatus.Rejected ? 'red' : 'gray'
              }>
                {currentClaim.status === ClaimStatus.Approved ? 'Approved' : 
                 currentClaim.status === ClaimStatus.Rejected ? 'Rejected' : 'Pending Decision'}
              </Timeline.Item>
              {currentClaim.status >= ClaimStatus.Approved && (
                <Timeline.Item color={currentClaim.status === ClaimStatus.Paid ? 'green' : 'blue'}>
                  {currentClaim.status === ClaimStatus.Paid ? 'Payment Completed' : 'Payment Processing'}
                </Timeline.Item>
              )}
            </Timeline>
          </Card>
        </Col>
      </Row>
      
      {/* Action Modal */}
      <Modal
        title={`${actionType === 'approve' ? 'Approve' : 
                 actionType === 'reject' ? 'Reject' : 
                 actionType === 'review' ? 'Mark Under Review' : 
                 actionType === 'requestInfo' ? 'Request More Information' :
                 'Process Payment'} Claim`}
        open={actionModalVisible}
        onOk={handleAction}
        onCancel={() => setActionModalVisible(false)}
        confirmLoading={processing}
        okText={actionType === 'approve' ? 'Approve' : 
               actionType === 'reject' ? 'Reject' : 
               actionType === 'review' ? 'Mark Under Review' : 
               actionType === 'requestInfo' ? 'Request Info' :
               'Process Payment'}
        okButtonProps={{ 
          danger: actionType === 'reject',
          type: actionType === 'payment' || actionType === 'approve' ? 'primary' : 'default'
        }}
      >
        {currentClaim && (
          <div>
            <div style={{ background: '#f5f5f5', padding: 16, borderRadius: 8, marginBottom: 16 }}>
              <p><strong>Claim:</strong> {currentClaim.claimNumber}</p>
              <p><strong>Title:</strong> {currentClaim.title}</p>
              <p><strong>Amount:</strong> ${currentClaim.amount.toFixed(2)}</p>
              <p><strong>Employee:</strong> {currentClaim.userName}</p>
            </div>
            
            {actionType === 'payment' && (
              <Alert
                message="Payment Confirmation"
                description="This action will mark the claim as paid and complete the workflow."
                type="warning"
                showIcon
                style={{ marginBottom: 16 }}
              />
            )}
            
            {actionType === 'requestInfo' && (
              <Alert
                message="Request Additional Information"
                description="This will notify the employee to provide more details or documentation."
                type="info"
                showIcon
                style={{ marginBottom: 16 }}
              />
            )}
            
            <div>
              <label style={{ display: 'block', marginBottom: 8, fontWeight: 'bold' }}>
                {actionType === 'approve' ? 'Approval Comments (Optional):' : 
                 actionType === 'reject' ? 'Rejection Reason (Required):' : 
                 actionType === 'review' ? 'Review Comments (Optional):' : 
                 actionType === 'requestInfo' ? 'Information Request (Required):' :
                 'Payment Notes (Optional):'}
              </label>
              <TextArea
                rows={4}
                value={comments}
                onChange={(e) => setComments(e.target.value)}
                placeholder={actionType === 'approve' ? 'Add any comments about the approval...' : 
                           actionType === 'reject' ? 'Please provide a reason for rejection...' : 
                           actionType === 'review' ? 'Add any review comments...' : 
                           actionType === 'requestInfo' ? 'Specify what additional information is needed...' :
                           'Add any payment processing notes...'}
                required={actionType === 'reject' || actionType === 'requestInfo'}
              />
              {(actionType === 'reject' || actionType === 'requestInfo') && !comments.trim() && (
                <p style={{ color: '#ff4d4f', fontSize: '12px', marginTop: '4px' }}>
                  This field is required
                </p>
              )}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};