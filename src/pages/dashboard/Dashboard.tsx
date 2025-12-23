import React, { useEffect } from 'react';
import { Card, Row, Col, Statistic, Typography, Spin, Table, Button, Alert, Tag } from 'antd';
import { FileTextOutlined, CheckCircleOutlined, ClockCircleOutlined, DollarOutlined, PlusOutlined, EyeOutlined, AuditOutlined, TeamOutlined, SettingOutlined } from '@ant-design/icons';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import type { RootState } from '../../store/store';
import { dashboardService, type DashboardStats } from '../../services/dashboardService';
import type { ClaimResponseDto } from '../../types/claim.types';
import { getClaimStatusText, getStatusColor } from '../../types/enums';

const { Title } = Typography;

export const Dashboard: React.FC = () => {
  const [stats, setStats] = React.useState<DashboardStats | null>(null);
  const [recentClaims, setRecentClaims] = React.useState<ClaimResponseDto[]>([]);
  const [loading, setLoading] = React.useState(true);
  const { user } = useSelector((state: RootState) => state.auth);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        const [dashboardStats, recentClaimsData] = await Promise.all([
          dashboardService.getStats(),
          dashboardService.getRecentClaims()
        ]);
        setStats(dashboardStats);
        setRecentClaims(recentClaimsData);
      } catch (error) {
        console.error('Failed to fetch dashboard data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  const recentClaimsColumns = [
    {
      title: 'Claim #',
      dataIndex: 'claimNumber',
      key: 'claimNumber',
      width: 120,
    },
    {
      title: 'Description',
      dataIndex: 'description',
      key: 'description',
      ellipsis: true,
    },
    {
      title: 'Amount',
      dataIndex: 'amount',
      key: 'amount',
      width: 100,
      render: (amount: number) => `$${amount?.toFixed(2) || '0.00'}`,
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      width: 120,
      render: (status: number) => (
        <Tag color={getStatusColor(status as any)}>
          {getClaimStatusText(status as any)}
        </Tag>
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

  return (
    <div style={{ minHeight: 'calc(100vh - 48px)' }}>
      <div style={{ marginBottom: 24 }}>
        <Title level={2} style={{ marginBottom: 8 }}>Dashboard</Title>
        <p style={{ color: '#666', marginBottom: 0 }}>Welcome back, {user?.firstName} {user?.lastName}</p>
        <p style={{ color: '#999', fontSize: '14px', marginBottom: 0 }}>
          Role: {user?.role === 1 ? 'Employee' : user?.role === 2 ? 'Agent' : user?.role === 3 ? 'Manager' : 'Admin'}
        </p>
      </div>

      <Row gutter={[24, 24]} style={{ marginBottom: 24 }}>
        {/* Employee Dashboard - Only their claims */}
        {user?.role === 1 && (
          <>
            <Col xs={24} sm={12} lg={6}>
              <Card style={{ height: '100%' }} styles={{ body: { padding: '24px' } }}>
                <Statistic
                  title="My Claims"
                  value={stats?.totalClaims || 0}
                  prefix={<FileTextOutlined style={{ color: '#1890ff' }} />}
                  styles={{ content: { color: '#1890ff', fontSize: '28px', fontWeight: 'bold' } }}
                />
              </Card>
            </Col>
            <Col xs={24} sm={12} lg={6}>
              <Card style={{ height: '100%' }} styles={{ body: { padding: '24px' } }}>
                <Statistic
                  title="Draft Claims"
                  value={stats?.draftClaims || 0}
                  prefix={<ClockCircleOutlined style={{ color: '#faad14' }} />}
                  styles={{ content: { color: '#faad14', fontSize: '28px', fontWeight: 'bold' } }}
                />
              </Card>
            </Col>
            <Col xs={24} sm={12} lg={6}>
              <Card style={{ height: '100%' }} styles={{ body: { padding: '24px' } }}>
                <Statistic
                  title="Approved"
                  value={stats?.approvedClaims || 0}
                  prefix={<CheckCircleOutlined style={{ color: '#52c41a' }} />}
                  styles={{ content: { color: '#52c41a', fontSize: '28px', fontWeight: 'bold' } }}
                />
              </Card>
            </Col>
            <Col xs={24} sm={12} lg={6}>
              <Card style={{ height: '100%' }} styles={{ body: { padding: '24px' } }}>
                <Statistic
                  title="Total Claimed"
                  value={stats?.totalAmount || 0}
                  prefix={<DollarOutlined style={{ color: '#16a34a' }} />}
                  precision={2}
                  styles={{ content: { color: '#16a34a', fontSize: '28px', fontWeight: 'bold' } }}
                />
              </Card>
            </Col>
          </>
        )}

        {/* Agent Dashboard - All claims they can review */}
        {user?.role === 2 && (
          <>
            <Col xs={24} sm={12} lg={6}>
              <Card style={{ height: '100%' }} styles={{ body: { padding: '24px' } }}>
                <Statistic
                  title="All Claims"
                  value={stats?.totalClaims || 0}
                  prefix={<FileTextOutlined style={{ color: '#1890ff' }} />}
                  styles={{ content: { color: '#1890ff', fontSize: '28px', fontWeight: 'bold' } }}
                />
              </Card>
            </Col>
            <Col xs={24} sm={12} lg={6}>
              <Card style={{ height: '100%' }} styles={{ body: { padding: '24px' } }}>
                <Statistic
                  title="Under Review"
                  value={stats?.underReviewClaims || 0}
                  prefix={<ClockCircleOutlined style={{ color: '#faad14' }} />}
                  styles={{ content: { color: '#faad14', fontSize: '28px', fontWeight: 'bold' } }}
                />
              </Card>
            </Col>
            <Col xs={24} sm={12} lg={6}>
              <Card style={{ height: '100%' }} styles={{ body: { padding: '24px' } }}>
                <Statistic
                  title="Submitted"
                  value={stats?.submittedClaims || 0}
                  prefix={<AuditOutlined style={{ color: '#722ed1' }} />}
                  styles={{ content: { color: '#722ed1', fontSize: '28px', fontWeight: 'bold' } }}
                />
              </Card>
            </Col>
            <Col xs={24} sm={12} lg={6}>
              <Card style={{ height: '100%' }} styles={{ body: { padding: '24px' } }}>
                <Statistic
                  title="Total Value"
                  value={stats?.totalAmount || 0}
                  prefix={<DollarOutlined style={{ color: '#16a34a' }} />}
                  precision={2}
                  styles={{ content: { color: '#16a34a', fontSize: '28px', fontWeight: 'bold' } }}
                />
              </Card>
            </Col>
          </>
        )}

        {/* Manager Dashboard - Approval focused */}
        {user?.role === 3 && (
          <>
            <Col xs={24} sm={12} lg={6}>
              <Card style={{ height: '100%' }} styles={{ body: { padding: '24px' } }}>
                <Statistic
                  title="Pending Approvals"
                  value={stats?.pendingApprovals || 0}
                  prefix={<ClockCircleOutlined style={{ color: '#faad14' }} />}
                  styles={{ content: { color: '#faad14', fontSize: '28px', fontWeight: 'bold' } }}
                />
              </Card>
            </Col>
            <Col xs={24} sm={12} lg={6}>
              <Card style={{ height: '100%' }} styles={{ body: { padding: '24px' } }}>
                <Statistic
                  title="Approved Today"
                  value={stats?.approvedToday || 0}
                  prefix={<CheckCircleOutlined style={{ color: '#52c41a' }} />}
                  styles={{ content: { color: '#52c41a', fontSize: '28px', fontWeight: 'bold' } }}
                />
              </Card>
            </Col>
            <Col xs={24} sm={12} lg={6}>
              <Card style={{ height: '100%' }} styles={{ body: { padding: '24px' } }}>
                <Statistic
                  title="Team Claims"
                  value={stats?.totalClaims || 0}
                  prefix={<TeamOutlined style={{ color: '#1890ff' }} />}
                  styles={{ content: { color: '#1890ff', fontSize: '28px', fontWeight: 'bold' } }}
                />
              </Card>
            </Col>
            <Col xs={24} sm={12} lg={6}>
              <Card style={{ height: '100%' }} styles={{ body: { padding: '24px' } }}>
                <Statistic
                  title="Approval Value"
                  value={stats?.totalAmount || 0}
                  prefix={<DollarOutlined style={{ color: '#16a34a' }} />}
                  precision={2}
                  styles={{ content: { color: '#16a34a', fontSize: '28px', fontWeight: 'bold' } }}
                />
              </Card>
            </Col>
          </>
        )}

        {/* Admin Dashboard - Full system overview */}
        {user?.role === 4 && (
          <>
            <Col xs={24} sm={12} lg={6}>
              <Card style={{ height: '100%' }} styles={{ body: { padding: '24px' } }}>
                <Statistic
                  title="Total Claims"
                  value={stats?.totalClaims || 0}
                  prefix={<FileTextOutlined style={{ color: '#1890ff' }} />}
                  styles={{ content: { color: '#1890ff', fontSize: '28px', fontWeight: 'bold' } }}
                />
              </Card>
            </Col>
            <Col xs={24} sm={12} lg={6}>
              <Card style={{ height: '100%' }} styles={{ body: { padding: '24px' } }}>
                <Statistic
                  title="Pending Payments"
                  value={stats?.pendingPayments || 0}
                  prefix={<DollarOutlined style={{ color: '#faad14' }} />}
                  styles={{ content: { color: '#faad14', fontSize: '28px', fontWeight: 'bold' } }}
                />
              </Card>
            </Col>
            <Col xs={24} sm={12} lg={6}>
              <Card style={{ height: '100%' }} styles={{ body: { padding: '24px' } }}>
                <Statistic
                  title="Paid Claims"
                  value={stats?.paidClaims || 0}
                  prefix={<CheckCircleOutlined style={{ color: '#52c41a' }} />}
                  styles={{ content: { color: '#52c41a', fontSize: '28px', fontWeight: 'bold' } }}
                />
              </Card>
            </Col>
            <Col xs={24} sm={12} lg={6}>
              <Card style={{ height: '100%' }} styles={{ body: { padding: '24px' } }}>
                <Statistic
                  title="System Value"
                  value={stats?.totalAmount || 0}
                  prefix={<DollarOutlined style={{ color: '#16a34a' }} />}
                  precision={2}
                  styles={{ content: { color: '#16a34a', fontSize: '28px', fontWeight: 'bold' } }}
                />
              </Card>
            </Col>
          </>
        )}
      </Row>

      <Row gutter={[24, 24]}>
        <Col xs={24} lg={16}>
          <Card 
            title="Recent Claims" 
            style={{ height: '500px' }}
            styles={{ body: { padding: '0', height: 'calc(100% - 57px)' } }}
          >
            <Table
              columns={recentClaimsColumns}
              dataSource={recentClaims}
              rowKey="claimId"
              pagination={false}
              scroll={{ y: 400 }}
              size="middle"
            />
          </Card>
        </Col>
        <Col xs={24} lg={8}>
          <Card 
            title="Quick Actions" 
            style={{ height: '500px' }}
            styles={{ body: { padding: '24px' } }}
          >
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              {/* Common actions for all roles */}
              <Button 
                type="primary" 
                size="large" 
                icon={<PlusOutlined />}
                block
                onClick={() => navigate('/claims/create')}
                style={{ height: '60px', fontSize: '16px' }}
              >
                <div>
                  <div>Create New Claim</div>
                  <div style={{ fontSize: '12px', opacity: 0.8 }}>Submit a new expense claim</div>
                </div>
              </Button>
              
              <Button 
                size="large" 
                icon={<EyeOutlined />}
                block
                onClick={() => navigate('/claims/my-claims')}
                style={{ height: '60px', fontSize: '16px' }}
              >
                <div>
                  <div>{user?.role === 1 ? 'My Claims' : 'View Claims'}</div>
                  <div style={{ fontSize: '12px', opacity: 0.8 }}>
                    {user?.role === 1 ? 'Check status of your claims' : 'View and manage claims'}
                  </div>
                </div>
              </Button>
              
              {/* Manager and Admin only */}
              {user?.role && user.role >= 3 && (
                <Button 
                  size="large" 
                  icon={<AuditOutlined />}
                  block
                  onClick={() => navigate('/approvals')}
                  style={{ height: '60px', fontSize: '16px' }}
                >
                  <div>
                    <div>Pending Approvals</div>
                    <div style={{ fontSize: '12px', opacity: 0.8 }}>Review claims awaiting approval</div>
                  </div>
                </Button>
              )}
              
              {/* Admin only */}
              {user?.role === 4 && (
                <>
                  <Button 
                    size="large" 
                    icon={<DollarOutlined />}
                    block
                    onClick={() => navigate('/claims/payment-processing')}
                    style={{ height: '60px', fontSize: '16px' }}
                  >
                    <div>
                      <div>Process Payments</div>
                      <div style={{ fontSize: '12px', opacity: 0.8 }}>Mark approved claims as paid</div>
                    </div>
                  </Button>
                  
                  <Button 
                    size="large" 
                    icon={<SettingOutlined />}
                    block
                    onClick={() => navigate('/admin/users')}
                    style={{ height: '60px', fontSize: '16px' }}
                  >
                    <div>
                      <div>User Management</div>
                      <div style={{ fontSize: '12px', opacity: 0.8 }}>Manage system users</div>
                    </div>
                  </Button>
                </>
              )}
            </div>
          </Card>
        </Col>
      </Row>
    </div>
  );
};