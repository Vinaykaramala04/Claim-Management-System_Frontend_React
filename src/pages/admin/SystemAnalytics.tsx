import React, { useEffect, useState } from 'react';
import { Card, Typography, Row, Col, Statistic, Table, Progress, message, Alert } from 'antd';
import { 
  FileTextOutlined, 
  CheckCircleOutlined, 
  ClockCircleOutlined, 
  DollarOutlined,
  UserOutlined,
  TrophyOutlined
} from '@ant-design/icons';
import { dashboardService } from '../../services/dashboardService';

const { Title } = Typography;

interface AnalyticsData {
  totalClaims: number;
  approvedClaims: number;
  pendingClaims: number;
  rejectedClaims: number;
  totalAmount: number;
  approvedAmount: number;
  totalUsers: number;
  claimsByCategory: Array<{
    category: string;
    count: number;
    percentage: number;
  }>;
  claimsByStatus: Array<{
    status: string;
    count: number;
    percentage: number;
  }>;
  monthlyTrends: Array<{
    month: string;
    claims: number;
    amount: number;
  }>;
  topUsers: Array<{
    userName: string;
    claimCount: number;
    totalAmount: number;
  }>;
}

export const SystemAnalytics: React.FC = () => {
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchAnalytics = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await dashboardService.getAnalytics();
      setAnalytics(data);
    } catch (error) {
      console.error('Analytics fetch error:', error);
      setError('Failed to fetch analytics data');
      // Set default empty data to prevent crashes
      setAnalytics({
        totalClaims: 0,
        approvedClaims: 0,
        pendingClaims: 0,
        rejectedClaims: 0,
        totalAmount: 0,
        approvedAmount: 0,
        totalUsers: 0,
        claimsByCategory: [],
        claimsByStatus: [],
        monthlyTrends: [],
        topUsers: []
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnalytics();
  }, []);

  if (loading) {
    return (
      <div>
        <Title level={2}>System Analytics</Title>
        <Card loading={true}>
          <p>Loading analytics data...</p>
        </Card>
      </div>
    );
  }

  if (error) {
    return (
      <div>
        <Title level={2}>System Analytics</Title>
        <Alert
          message="Analytics Unavailable"
          description={error}
          type="warning"
          showIcon
        />
      </div>
    );
  }

  if (!analytics) {
    return (
      <div>
        <Title level={2}>System Analytics</Title>
        <Alert
          message="No Data Available"
          description="Analytics data is not available at this time."
          type="info"
          showIcon
        />
      </div>
    );
  }

  const approvalRate = analytics.totalClaims > 0 
    ? ((analytics.approvedClaims / analytics.totalClaims) * 100).toFixed(1)
    : '0';

  return (
    <div>
      <div style={{ marginBottom: 24 }}>
        <Title level={2} style={{ marginBottom: 0 }}>System Analytics</Title>
        <p style={{ color: '#666' }}>Comprehensive system metrics and insights</p>
      </div>

      {/* Key Metrics */}
      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        <Col xs={24} sm={12} md={6}>
          <Card>
            <Statistic
              title="Total Claims"
              value={analytics.totalClaims}
              prefix={<FileTextOutlined />}
              valueStyle={{ color: '#1890ff' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card>
            <Statistic
              title="Approved Claims"
              value={analytics.approvedClaims}
              prefix={<CheckCircleOutlined />}
              valueStyle={{ color: '#52c41a' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card>
            <Statistic
              title="Pending Claims"
              value={analytics.pendingClaims}
              prefix={<ClockCircleOutlined />}
              valueStyle={{ color: '#faad14' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card>
            <Statistic
              title="Total Users"
              value={analytics.totalUsers}
              prefix={<UserOutlined />}
              valueStyle={{ color: '#722ed1' }}
            />
          </Card>
        </Col>
      </Row>

      {/* Financial Metrics */}
      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        <Col xs={24} sm={12}>
          <Card>
            <Statistic
              title="Total Claim Amount"
              value={analytics.totalAmount}
              prefix={<DollarOutlined />}
              precision={2}
              valueStyle={{ color: '#1890ff' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12}>
          <Card>
            <Statistic
              title="Approved Amount"
              value={analytics.approvedAmount}
              prefix={<DollarOutlined />}
              precision={2}
              valueStyle={{ color: '#52c41a' }}
            />
          </Card>
        </Col>
      </Row>

      {/* Approval Rate */}
      <Row gutter={[16, 16]}>
        <Col span={24}>
          <Card title="Approval Rate">
            <Progress
              percent={parseFloat(approvalRate)}
              strokeColor="#52c41a"
              format={() => `${approvalRate}%`}
            />
          </Card>
        </Col>
      </Row>
    </div>
  );
};