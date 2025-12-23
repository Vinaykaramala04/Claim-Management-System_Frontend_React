import React, { useEffect } from 'react';
import { Card, Typography, Table, Tag, Button, Spin } from 'antd';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { EyeOutlined } from '@ant-design/icons';
import type { RootState, AppDispatch } from '../../store/store';
import { fetchMyClaimsAsync } from '../../store/slices/claimsSlice';
import { getClaimStatusText, getStatusColor, ClaimStatus } from '../../types/enums';

const { Title } = Typography;

export const MyClaims: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();
  const { myClaims, loading } = useSelector((state: RootState) => state.claims);

  useEffect(() => {
    dispatch(fetchMyClaimsAsync());
  }, [dispatch]);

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
    },
    {
      title: 'Amount',
      dataIndex: 'amount',
      key: 'amount',
      render: (amount: number) => `$${amount.toFixed(2)}`,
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
      title: 'Date',
      dataIndex: 'submittedAt',
      key: 'submittedAt',
      render: (date: string) => date ? new Date(date).toLocaleDateString() : 'Draft',
    },
    {
      title: 'Actions',
      key: 'actions',
      render: (_: any, record: any) => (
        <Button
          type="link"
          icon={<EyeOutlined />}
          onClick={() => navigate(`/claims/${record.claimId}`)}
        >
          View
        </Button>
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
    <div style={{ padding: '0', minHeight: '100vh' }}>
      <div style={{ marginBottom: 24 }}>
        <Title level={2} style={{ marginBottom: 0 }}>My Claims</Title>
        <p style={{ color: '#666' }}>View and manage all your submitted claims</p>
      </div>
      <Card style={{ borderRadius: '8px' }}>
        <Table
          columns={columns}
          dataSource={myClaims}
          rowKey="claimId"
          pagination={{
            pageSize: 10,
            showSizeChanger: true,
            showQuickJumper: true,
            showTotal: (total, range) => `${range[0]}-${range[1]} of ${total} claims`,
          }}
          scroll={{ x: 800 }}
        />
      </Card>
    </div>
  );
};