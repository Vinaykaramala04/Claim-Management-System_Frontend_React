import React, { useEffect, useState } from 'react';
import { Card, Typography, Table, Tag, Button, Space, Select, Input, Spin, Dropdown, message } from 'antd';
import { EyeOutlined, SearchOutlined, MoreOutlined, EditOutlined, CheckCircleOutlined, CloseCircleOutlined } from '@ant-design/icons';
import { useNavigate, useLocation } from 'react-router-dom';
import { useSelector } from 'react-redux';
import type { RootState } from '../../store/store';
import { claimService } from '../../services/claimService';
import { getClaimStatusText, getClaimTypeText, getPriorityText, getStatusColor, ClaimStatus, ClaimType, Priority } from '../../types/enums';
import type { ClaimResponseDto } from '../../types/claim.types';

const { Title } = Typography;

export const ClaimsList: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useSelector((state: RootState) => state.auth);
  const [claims, setClaims] = useState<ClaimResponseDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [filteredClaims, setFilteredClaims] = useState<ClaimResponseDto[]>([]);
  const [filters, setFilters] = useState({
    status: undefined as ClaimStatus | undefined,
    type: undefined as ClaimType | undefined,
    search: '',
  });

  // Determine page type based on route
  const getPageType = () => {
    if (location.pathname.includes('/under-review')) {
      return 'under-review';
    }
    return 'all';
  };

  const pageType = getPageType();

  useEffect(() => {
    fetchClaims();
  }, [pageType]);

  useEffect(() => {
    applyFilters();
  }, [claims, filters]);

  const fetchClaims = async () => {
    try {
      setLoading(true);
      
      if (user?.role === 1) {
        // Employee - only their claims
        const myClaims = await claimService.getMyClaims();
        setClaims(myClaims);
      } else {
        // Agent, Manager, Admin - filter based on page type
        if (pageType === 'under-review') {
          // Only fetch under review claims
          const underReviewClaims = await claimService.getClaimsByStatus(ClaimStatus.UnderReview);
          setClaims(underReviewClaims);
        } else {
          // Fetch all claims
          const [submitted, underReview, moreInfo, approved, rejected, paid, draft] = await Promise.all([
            claimService.getClaimsByStatus(ClaimStatus.Submitted),
            claimService.getClaimsByStatus(ClaimStatus.UnderReview),
            claimService.getClaimsByStatus(ClaimStatus.MoreInfoRequired),
            claimService.getClaimsByStatus(ClaimStatus.Approved),
            claimService.getClaimsByStatus(ClaimStatus.Rejected),
            claimService.getClaimsByStatus(ClaimStatus.Paid),
            claimService.getClaimsByStatus(ClaimStatus.Draft),
          ]);
          const allClaims = [...draft, ...submitted, ...underReview, ...moreInfo, ...approved, ...rejected, ...paid];
          setClaims(allClaims);
        }
      }
    } catch (error) {
      console.error('Failed to fetch claims:', error);
    } finally {
      setLoading(false);
    }
  };

  const applyFilters = () => {
    let filtered = [...claims];
    if (filters.status) {
      filtered = filtered.filter(claim => claim.status === filters.status);
    }
    if (filters.type) {
      filtered = filtered.filter(claim => claim.claimType === filters.type);
    }
    if (filters.search) {
      filtered = filtered.filter(claim => 
        claim.claimNumber.toLowerCase().includes(filters.search.toLowerCase()) ||
        claim.title.toLowerCase().includes(filters.search.toLowerCase()) ||
        claim.userName.toLowerCase().includes(filters.search.toLowerCase())
      );
    }
    setFilteredClaims(filtered);
  };

  const handleStatusUpdate = async (claimId: number, newStatus: ClaimStatus, comments?: string) => {
    try {
      await claimService.updateClaimStatus(claimId, newStatus, comments);
      message.success('Claim status updated successfully');
      fetchClaims();
    } catch (error) {
      message.error('Failed to update claim status');
    }
  };

  const getActionMenu = (record: ClaimResponseDto) => {
    const userRole = user?.role || 1;
    const items = [
      {
        key: 'view',
        label: 'View Details',
        icon: <EyeOutlined />,
        onClick: () => navigate(`/claims/${record.claimId}`),
      },
    ];

    // Agent can update status to Under Review or More Info Required
    if (userRole >= 2 && record.status === ClaimStatus.Submitted) {
      items.push({
        key: 'review',
        label: 'Mark Under Review',
        icon: <EditOutlined />,
        onClick: () => handleStatusUpdate(record.claimId, ClaimStatus.UnderReview),
      });
    }

    // Manager/Admin can approve or reject
    if (userRole >= 3 && record.status === ClaimStatus.UnderReview) {
      items.push(
        {
          key: 'approve',
          label: 'Approve',
          icon: <CheckCircleOutlined />,
          onClick: () => navigate(`/approvals/${record.claimId}?action=approve`),
        },
        {
          key: 'reject',
          label: 'Reject',
          icon: <CloseCircleOutlined />,
          onClick: () => navigate(`/approvals/${record.claimId}?action=reject`),
        }
      );
    }

    return { items };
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
      title: 'Type',
      dataIndex: 'claimType',
      key: 'claimType',
      render: (type: ClaimType) => getClaimTypeText(type),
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
      render: (status: ClaimStatus) => (
        <Tag color={getStatusColor(status)}>
          {getClaimStatusText(status)}
        </Tag>
      ),
    },
    // Only show 'Submitted By' column for non-employees
    ...(user?.role !== 1 ? [{
      title: 'Submitted By',
      dataIndex: 'userName',
      key: 'userName',
    }] : []),
    {
      title: 'Date',
      dataIndex: 'submittedAt',
      key: 'submittedAt',
      render: (date: string) => date ? new Date(date).toLocaleDateString() : 'Draft',
    },
    {
      title: 'Actions',
      key: 'actions',
      render: (_: any, record: ClaimResponseDto) => (
        <Dropdown menu={getActionMenu(record)} trigger={['click']}>
          <Button type="text" icon={<MoreOutlined />} />
        </Dropdown>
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
    <div>
      <div style={{ marginBottom: 24 }}>
        <Title level={2} style={{ marginBottom: 0 }}>
          {pageType === 'under-review' ? 'Under Review Claims' : 
           user?.role === 1 ? 'My Claims' : 'All Claims'}
        </Title>
        <p style={{ color: '#666' }}>
          {pageType === 'under-review' ? 'Claims currently under review' :
           user?.role === 1 
            ? 'View and manage your submitted claims' 
            : 'View and manage all claims in the system'
          }
        </p>
      </div>
      
      <Card style={{ marginBottom: 16 }}>
        <Space wrap>
          <Input
            placeholder="Search claims..."
            prefix={<SearchOutlined />}
            value={filters.search}
            onChange={(e) => setFilters(prev => ({ ...prev, search: e.target.value }))}
            style={{ width: 200 }}
          />
          <Select
            placeholder="Filter by Status"
            value={filters.status}
            onChange={(value) => setFilters(prev => ({ ...prev, status: value }))}
            allowClear
            style={{ width: 150 }}
          >
            <Select.Option value={ClaimStatus.Draft}>Draft</Select.Option>
            <Select.Option value={ClaimStatus.Submitted}>Submitted</Select.Option>
            <Select.Option value={ClaimStatus.UnderReview}>Under Review</Select.Option>
            <Select.Option value={ClaimStatus.MoreInfoRequired}>More Info Required</Select.Option>
            <Select.Option value={ClaimStatus.Approved}>Approved</Select.Option>
            <Select.Option value={ClaimStatus.Rejected}>Rejected</Select.Option>
            {user?.role === 4 && <Select.Option value={ClaimStatus.Paid}>Paid</Select.Option>}
          </Select>
          <Select
            placeholder="Filter by Type"
            value={filters.type}
            onChange={(value) => setFilters(prev => ({ ...prev, type: value }))}
            allowClear
            style={{ width: 150 }}
          >
            <Select.Option value={ClaimType.Medical}>Medical</Select.Option>
            <Select.Option value={ClaimType.Travel}>Travel</Select.Option>
            <Select.Option value={ClaimType.Equipment}>Equipment</Select.Option>
            <Select.Option value={ClaimType.Reimbursement}>Reimbursement</Select.Option>
          </Select>
        </Space>
      </Card>

      <Card style={{ borderRadius: '8px' }}>
        <Table
          columns={columns}
          dataSource={filteredClaims}
          rowKey="claimId"
          pagination={{
            pageSize: 15,
            showSizeChanger: true,
            showQuickJumper: true,
            showTotal: (total, range) => `${range[0]}-${range[1]} of ${total} claims`,
          }}
          scroll={{ x: 1000 }}
        />
      </Card>
    </div>
  );
};