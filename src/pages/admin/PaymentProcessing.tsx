import React, { useEffect, useState } from 'react';
import { Card, Typography, Table, Tag, Button, Space, message, Spin, Modal, Alert } from 'antd';
import { useSelector } from 'react-redux';
import { DollarOutlined, EyeOutlined, CheckCircleOutlined } from '@ant-design/icons';
import type { RootState } from '../../store/store';
import { claimService } from '../../services/claimService';
import { getClaimStatusText, getStatusColor, ClaimStatus } from '../../types/enums';
import { useNavigate } from 'react-router-dom';
import type { ClaimResponseDto } from '../../types/claim.types';

const { Title } = Typography;

export const PaymentProcessing: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useSelector((state: RootState) => state.auth);
  const [approvedClaims, setApprovedClaims] = useState<ClaimResponseDto[]>([]);
  const [recentlyPaid, setRecentlyPaid] = useState<ClaimResponseDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [processingPayment, setProcessingPayment] = useState(false);
  const [selectedClaim, setSelectedClaim] = useState<ClaimResponseDto | null>(null);
  const [paymentModalVisible, setPaymentModalVisible] = useState(false);

  useEffect(() => {
    if (user?.role === 4) {
      fetchApprovedClaims();
    }
  }, [user]);

  const fetchApprovedClaims = async () => {
    try {
      setLoading(true);
      console.log('Fetching approved claims with status:', ClaimStatus.Approved);
      
      // Fetch approved claims (pending payment)
      const approvedClaimsData = await claimService.getClaimsByStatus(ClaimStatus.Approved);
      console.log('Approved claims received:', approvedClaimsData);
      setApprovedClaims(approvedClaimsData || []);
      
      // Fetch recently paid claims (last 30 days)
      const paidClaimsData = await claimService.getClaimsByStatus(ClaimStatus.Paid);
      const recentlyPaidClaims = (paidClaimsData || []).filter(claim => {
        if (!claim.paidAt) return false;
        const paidDate = new Date(claim.paidAt);
        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
        return paidDate >= thirtyDaysAgo;
      }).slice(0, 10); // Show only last 10
      
      console.log('Recently paid claims:', recentlyPaidClaims);
      setRecentlyPaid(recentlyPaidClaims);
      
    } catch (error: any) {
      console.error('Error fetching claims:', error);
      message.error(error?.message || 'Failed to fetch claims');
      setApprovedClaims([]);
      setRecentlyPaid([]);
    } finally {
      setLoading(false);
    }
  };

  const showPaymentModal = (claim: ClaimResponseDto) => {
    setSelectedClaim(claim);
    setPaymentModalVisible(true);
  };

  const processPayment = async () => {
    if (!selectedClaim) return;

    try {
      setProcessingPayment(true);
      await claimService.updateClaimStatus(selectedClaim.claimId, ClaimStatus.Paid, 'Payment processed by admin');
      message.success('Payment processed successfully');
      setPaymentModalVisible(false);
      setSelectedClaim(null);
      fetchApprovedClaims();
    } catch (error: any) {
      console.error('Payment processing error:', error);
      message.error(error?.message || 'Failed to process payment');
    } finally {
      setProcessingPayment(false);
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
      title: 'Employee',
      dataIndex: 'userName',
      key: 'userName',
    },
    {
      title: 'Amount',
      dataIndex: 'amount',
      key: 'amount',
      render: (amount: number) => (
        <span style={{ fontWeight: 'bold', color: '#52c41a' }}>
          ${amount.toFixed(2)}
        </span>
      ),
    },
    {
      title: 'Approved Date',
      dataIndex: 'approvedAt',
      key: 'approvedAt',
      render: (date: string) => date ? new Date(date).toLocaleDateString() : 'N/A',
    },
    {
      title: 'Days Since Approval',
      key: 'daysSinceApproval',
      render: (_: any, record: ClaimResponseDto) => {
        if (!record.approvedAt) return 'N/A';
        const days = Math.floor((Date.now() - new Date(record.approvedAt).getTime()) / (1000 * 60 * 60 * 24));
        return (
          <Tag color={days > 5 ? 'red' : days > 2 ? 'orange' : 'green'}>
            {days} days
          </Tag>
        );
      },
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (status: ClaimStatus) => (
        <Tag color={getStatusColor(status)}>
          {getClaimStatusText(status)}
        </Tag>
      ),
    },
    {
      title: 'Actions',
      key: 'actions',
      render: (_: any, record: ClaimResponseDto) => (
        <Space>
          <Button
            type="link"
            icon={<EyeOutlined />}
            onClick={() => navigate(`/claims/${record.claimId}`)}
          >
            View
          </Button>
          <Button
            type="primary"
            icon={<DollarOutlined />}
            onClick={() => showPaymentModal(record)}
          >
            Process Payment
          </Button>
        </Space>
      ),
    },
  ];

  // Check if user is Admin
  if (user?.role !== 4) {
    return (
      <div>
        <Alert
          message="Access Denied"
          description="Only Admins can process payments."
          type="error"
          showIcon
        />
      </div>
    );
  }

  if (loading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '60vh' }}>
        <Spin size="large" />
      </div>
    );
  }

  const totalAmount = approvedClaims.reduce((sum, claim) => sum + claim.amount, 0);
  const totalPaidAmount = recentlyPaid.reduce((sum, claim) => sum + claim.amount, 0);

  return (
    <div>
      <div style={{ marginBottom: 24 }}>
        <Title level={2} style={{ marginBottom: 0 }}>Payment Processing</Title>
        <p style={{ color: '#666' }}>Process insurance claim settlements</p>
        
        <div style={{ display: 'flex', gap: 16, marginTop: 16 }}>
          <Card size="small" style={{ minWidth: 200 }}>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#52c41a' }}>
                {approvedClaims.length}
              </div>
              <div style={{ color: '#666' }}>Pending Settlements</div>
            </div>
          </Card>
          <Card size="small" style={{ minWidth: 200 }}>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#1890ff' }}>
                ${totalAmount.toFixed(2)}
              </div>
              <div style={{ color: '#666' }}>Pending Amount</div>
            </div>
          </Card>
          <Card size="small" style={{ minWidth: 200 }}>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#52c41a' }}>
                {recentlyPaid.length}
              </div>
              <div style={{ color: '#666' }}>Recently Paid (30 days)</div>
            </div>
          </Card>
          <Card size="small" style={{ minWidth: 200 }}>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#722ed1' }}>
                ${totalPaidAmount.toFixed(2)}
              </div>
              <div style={{ color: '#666' }}>Total Paid (30 days)</div>
            </div>
          </Card>
        </div>
      </div>

      <Card style={{ borderRadius: '8px', marginBottom: 24 }}>
        <Title level={4}>Pending Payments</Title>
        {approvedClaims.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '40px' }}>
            <Alert
              message="No Pending Payments"
              description="All approved claims have been processed. New approved claims will appear here for payment processing."
              type="info"
              showIcon
            />
          </div>
        ) : (
          <Table
            columns={columns}
            dataSource={approvedClaims}
            rowKey="claimId"
            pagination={{
              pageSize: 10,
              showSizeChanger: true,
              showQuickJumper: true,
              showTotal: (total, range) => `${range[0]}-${range[1]} of ${total} claims`,
            }}
            scroll={{ x: 1000 }}
          />
        )}
      </Card>

      {recentlyPaid.length > 0 && (
        <Card style={{ borderRadius: '8px' }}>
          <Title level={4}>Recently Processed Payments (Last 30 Days)</Title>
          <Table
            columns={[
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
                title: 'Employee',
                dataIndex: 'userName',
                key: 'userName',
              },
              {
                title: 'Amount',
                dataIndex: 'amount',
                key: 'amount',
                render: (amount: number) => (
                  <span style={{ fontWeight: 'bold', color: '#52c41a' }}>
                    ${amount.toFixed(2)}
                  </span>
                ),
              },
              {
                title: 'Paid Date',
                dataIndex: 'paidAt',
                key: 'paidAt',
                render: (date: string) => date ? new Date(date).toLocaleDateString() : 'N/A',
              },
              {
                title: 'Status',
                dataIndex: 'status',
                key: 'status',
                render: (status: ClaimStatus) => (
                  <Tag color={getStatusColor(status)}>
                    {getClaimStatusText(status)}
                  </Tag>
                ),
              },
              {
                title: 'Actions',
                key: 'actions',
                render: (_: any, record: ClaimResponseDto) => (
                  <Button
                    type="link"
                    icon={<EyeOutlined />}
                    onClick={() => navigate(`/claims/${record.claimId}`)}
                  >
                    View
                  </Button>
                ),
              },
            ]}
            dataSource={recentlyPaid}
            rowKey="claimId"
            pagination={{
              pageSize: 5,
              showSizeChanger: false,
              showQuickJumper: false,
            }}
            scroll={{ x: 1000 }}
          />
        </Card>
      )}

      <Modal
        title="Process Payment"
        open={paymentModalVisible}
        onOk={processPayment}
        onCancel={() => setPaymentModalVisible(false)}
        confirmLoading={processingPayment}
        okText="Process Payment"
        okButtonProps={{ icon: <CheckCircleOutlined /> }}
      >
        {selectedClaim && (
          <div>
            <Alert
              message="Payment Confirmation"
              description="This action will mark the claim as paid and complete the workflow."
              type="warning"
              showIcon
              style={{ marginBottom: 16 }}
            />
            
            <div style={{ background: '#f5f5f5', padding: 16, borderRadius: 8 }}>
              <p><strong>Claim Number:</strong> {selectedClaim.claimNumber}</p>
              <p><strong>Title:</strong> {selectedClaim.title}</p>
              <p><strong>Employee:</strong> {selectedClaim.userName}</p>
              <p><strong>Amount:</strong> <span style={{ fontSize: '18px', fontWeight: 'bold', color: '#52c41a' }}>${selectedClaim.amount.toFixed(2)}</span></p>
              <p><strong>Approved Date:</strong> {selectedClaim.approvedAt ? new Date(selectedClaim.approvedAt).toLocaleDateString() : 'N/A'}</p>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};