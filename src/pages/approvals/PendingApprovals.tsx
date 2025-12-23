import React, { useEffect, useState } from 'react';
import { Card, Typography, Table, Tag, Button, Space, message, Spin, Modal, Input, Alert } from 'antd';
import { useDispatch, useSelector } from 'react-redux';
import { CheckOutlined, CloseOutlined, EyeOutlined, CommentOutlined } from '@ant-design/icons';
import type { RootState, AppDispatch } from '../../store/store';
import { fetchPendingApprovalsAsync } from '../../store/slices/claimsSlice';
import { processApprovalAsync } from '../../store/slices/approvalsSlice';
import { getClaimStatusText, getStatusColor, ApprovalStatus, ClaimStatus } from '../../types/enums';
import { useNavigate } from 'react-router-dom';

const { TextArea } = Input;

const { Title } = Typography;

export const PendingApprovals: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();
  const { user } = useSelector((state: RootState) => state.auth);
  const { pendingApprovals, loading } = useSelector((state: RootState) => state.claims);
  const { loading: approvalLoading } = useSelector((state: RootState) => state.approvals);
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedClaim, setSelectedClaim] = useState<any>(null);
  const [approvalAction, setApprovalAction] = useState<'approve' | 'reject'>('approve');
  const [comments, setComments] = useState('');

  useEffect(() => {
    dispatch(fetchPendingApprovalsAsync());
  }, [dispatch]);

  const showApprovalModal = (claim: any, action: 'approve' | 'reject') => {
    setSelectedClaim(claim);
    setApprovalAction(action);
    setComments('');
    setModalVisible(true);
  };

  const handleApproval = async () => {
    if (!selectedClaim) return;
    
    try {
      const status = approvalAction === 'approve' ? ApprovalStatus.Approved : ApprovalStatus.Rejected;
      await dispatch(processApprovalAsync({ 
        claimId: selectedClaim.claimId, 
        status, 
        comments: comments.trim() || undefined 
      })).unwrap();
      
      message.success(`Claim ${approvalAction}d successfully`);
      setModalVisible(false);
      dispatch(fetchPendingApprovalsAsync());
    } catch (error: any) {
      message.error(error || 'Failed to process approval');
    }
  };

  const columns = [
    {
      title: 'Claim Number',
      dataIndex: 'claimNumber',
      key: 'claimNumber',
    },
    {
      title: 'Title',
      dataIndex: 'title',
      key: 'title',
      ellipsis: true,
    },
    {
      title: 'Amount',
      dataIndex: 'amount',
      key: 'amount',
      render: (amount: number) => `$${amount.toFixed(2)}`,
    },
    {
      title: 'Submitted By',
      dataIndex: 'userName',
      key: 'userName',
    },
    {
      title: 'Priority',
      dataIndex: 'priority',
      key: 'priority',
      render: (priority: number) => {
        const colors = { 1: 'green', 2: 'blue', 3: 'orange', 4: 'red' };
        const labels = { 1: 'Low', 2: 'Medium', 3: 'High', 4: 'Critical' };
        return (
          <Tag color={colors[priority as keyof typeof colors]}>
            {labels[priority as keyof typeof labels]}
          </Tag>
        );
      },
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (status: number) => (
        <Tag color={getStatusColor(status as any)}>
          {getClaimStatusText(status as any)}
        </Tag>
      ),
    },
    {
      title: 'Days Pending',
      key: 'daysPending',
      render: (_: any, record: any) => {
        const days = Math.floor((Date.now() - new Date(record.submittedAt).getTime()) / (1000 * 60 * 60 * 24));
        return (
          <Tag color={days > 7 ? 'red' : days > 3 ? 'orange' : 'green'}>
            {days} days
          </Tag>
        );
      },
    },
    {
      title: 'Submitted',
      dataIndex: 'submittedAt',
      key: 'submittedAt',
      render: (date: string) => new Date(date).toLocaleDateString(),
    },
    {
      title: 'Actions',
      key: 'actions',
      render: (_: any, record: any) => (
        <Space>
          <Button
            type="link"
            icon={<EyeOutlined />}
            onClick={() => navigate(`/claims/${record.claimId}`)}
          >
            Review
          </Button>
          <Button
            type="primary"
            icon={<CheckOutlined />}
            size="small"
            onClick={() => showApprovalModal(record, 'approve')}
          >
            Approve
          </Button>
          <Button
            danger
            icon={<CloseOutlined />}
            size="small"
            onClick={() => showApprovalModal(record, 'reject')}
          >
            Reject
          </Button>
        </Space>
      ),
    },
  ];

  if (loading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '60vh' }}>
        <Spin size="large" />
      </div>
    );
  }

  // Check if user has approval authority (Manager or Admin)
  if (user?.role < 3) {
    return (
      <div>
        <Alert
          message="Access Denied"
          description="Only Managers and Admins can approve claims."
          type="warning"
          showIcon
        />
      </div>
    );
  }

  return (
    <div>
      <div style={{ marginBottom: 24 }}>
        <Title level={2} style={{ marginBottom: 0 }}>Pending Approvals</Title>
        <p style={{ color: '#666' }}>Review and approve claims requiring your approval</p>
        {user?.role === 3 && (
          <Alert
            message="Manager Authority"
            description="You can approve/reject claims as a Manager."
            type="info"
            showIcon
            style={{ marginTop: 8 }}
          />
        )}
        {user?.role === 4 && (
          <Alert
            message="Admin Authority"
            description="You have full approval authority and can process payments."
            type="success"
            showIcon
            style={{ marginTop: 8 }}
          />
        )}
      </div>
      
      <Card style={{ borderRadius: '8px' }}>
        <Table
          columns={columns}
          dataSource={pendingApprovals}
          rowKey="claimId"
          pagination={{
            pageSize: 10,
            showSizeChanger: true,
            showQuickJumper: true,
            showTotal: (total, range) => `${range[0]}-${range[1]} of ${total} claims`,
          }}
          scroll={{ x: 1000 }}
        />
      </Card>

      <Modal
        title={`${approvalAction === 'approve' ? 'Approve' : 'Reject'} Claim`}
        open={modalVisible}
        onOk={handleApproval}
        onCancel={() => setModalVisible(false)}
        confirmLoading={approvalLoading}
        okText={approvalAction === 'approve' ? 'Approve' : 'Reject'}
        okButtonProps={{ danger: approvalAction === 'reject' }}
      >
        {selectedClaim && (
          <div>
            <p><strong>Claim:</strong> {selectedClaim.claimNumber}</p>
            <p><strong>Title:</strong> {selectedClaim.title}</p>
            <p><strong>Amount:</strong> ${selectedClaim.amount?.toFixed(2)}</p>
            <p><strong>Submitted By:</strong> {selectedClaim.userName}</p>
            
            <div style={{ marginTop: 16 }}>
              <label style={{ display: 'block', marginBottom: 8, fontWeight: 'bold' }}>
                {approvalAction === 'approve' ? 'Approval Comments (Optional):' : 'Rejection Reason:'}
              </label>
              <TextArea
                rows={4}
                value={comments}
                onChange={(e) => setComments(e.target.value)}
                placeholder={approvalAction === 'approve' 
                  ? 'Add any comments about the approval...' 
                  : 'Please provide a reason for rejection...'}
              />
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};