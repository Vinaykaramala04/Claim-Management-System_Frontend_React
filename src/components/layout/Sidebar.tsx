import React from 'react';
import { Layout, Menu } from 'antd';
import { useNavigate, useLocation } from 'react-router-dom';
import { useSelector } from 'react-redux';
import type { RootState } from '../../store/store';
import {
  DashboardOutlined,
  FileTextOutlined,
  PlusOutlined,
  CheckCircleOutlined,
  BellOutlined,
  UserOutlined,
  SettingOutlined,
  AuditOutlined,
  TeamOutlined,
} from '@ant-design/icons';

const { Sider } = Layout;

export const Sidebar: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useSelector((state: RootState) => state.auth);
  
  // Role-based menu items based on actual workflow
  const getMenuItems = () => {
    const userRole = user?.role || 1;
    const baseItems = [
      {
        key: '/dashboard',
        icon: <DashboardOutlined />,
        label: 'Dashboard',
      },
      {
        key: '/notifications',
        icon: <BellOutlined />,
        label: 'Notifications',
      },
    ];

    // Employee (Role = 1) - Can only see their own claims
    if (userRole === 1) {
      return [
        ...baseItems,
        {
          key: 'claims',
          icon: <FileTextOutlined />,
          label: 'My Claims',
          children: [
            {
              key: '/claims/my-claims',
              label: 'View My Claims',
            },
            {
              key: '/claims/create',
              icon: <PlusOutlined />,
              label: 'Create Claim',
            },
          ],
        },
      ];
    }

    // Agent (Role = 2) - Can see all claims, update status
    if (userRole === 2) {
      return [
        ...baseItems,
        {
          key: 'claims',
          icon: <FileTextOutlined />,
          label: 'Claims Management',
          children: [
            {
              key: '/claims/my-claims',
              label: 'My Claims',
            },
            {
              key: '/claims/create',
              icon: <PlusOutlined />,
              label: 'Create Claim',
            },
            {
              key: '/claims/all',
              icon: <AuditOutlined />,
              label: 'All Claims',
            },
            {
              key: '/claims/under-review',
              label: 'Under Review',
            },
          ],
        },
      ];
    }

    // Manager (Role = 3) - Can approve/reject claims
    if (userRole === 3) {
      return [
        ...baseItems,
        {
          key: 'claims',
          icon: <FileTextOutlined />,
          label: 'Claims Management',
          children: [
            {
              key: '/claims/my-claims',
              label: 'My Claims',
            },
            {
              key: '/claims/create',
              icon: <PlusOutlined />,
              label: 'Create Claim',
            },
            {
              key: '/claims/all',
              icon: <AuditOutlined />,
              label: 'All Claims',
            },
          ],
        },
        {
          key: '/approvals',
          icon: <CheckCircleOutlined />,
          label: 'Pending Approvals',
        },
        {
          key: 'analytics',
          icon: <TeamOutlined />,
          label: 'Analytics',
          children: [
            {
              key: '/analytics/team',
              label: 'Team Analytics',
            },
          ],
        },
      ];
    }

    // Admin (Role = 4) - Full system access
    if (userRole === 4) {
      return [
        ...baseItems,
        {
          key: 'claims',
          icon: <FileTextOutlined />,
          label: 'Claims Management',
          children: [
            {
              key: '/claims/my-claims',
              label: 'My Claims',
            },
            {
              key: '/claims/create',
              icon: <PlusOutlined />,
              label: 'Create Claim',
            },
            {
              key: '/claims/all',
              icon: <AuditOutlined />,
              label: 'All Claims',
            },
            {
              key: '/claims/payment-processing',
              label: 'Payment Processing',
            },
          ],
        },
        {
          key: '/approvals',
          icon: <CheckCircleOutlined />,
          label: 'Pending Approvals',
        },
        {
          key: 'admin',
          icon: <SettingOutlined />,
          label: 'Administration',
          children: [
            {
              key: '/admin/users',
              icon: <UserOutlined />,
              label: 'User Management',
            },
            {
              key: '/admin/categories',
              label: 'Categories',
            },
            {
              key: '/admin/analytics',
              label: 'System Analytics',
            },
          ],
        },
      ];
    }

    return baseItems;
  };

  const menuItems = getMenuItems();

  const handleMenuClick = ({ key }: { key: string }) => {
    navigate(key);
  };

  // Get selected keys based on current path
  const getSelectedKeys = () => {
    const path = location.pathname;
    if (path.startsWith('/claims/') && path !== '/claims/create') {
      return ['/claims'];
    }
    return [path];
  };

  // Get open keys for submenus
  const getOpenKeys = () => {
    const path = location.pathname;
    if (path.startsWith('/claims') || path === '/my-claims') {
      return ['claims'];
    }
    if (path.startsWith('/admin')) {
      return ['admin'];
    }
    return [];
  };

  return (
    <Sider
      width={250}
      className="bg-white shadow-lg"
      breakpoint="lg"
      collapsedWidth="0"
    >
      <div style={{ padding: '16px', borderBottom: '1px solid #f0f0f0' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <div style={{ 
            width: '32px', 
            height: '32px', 
            backgroundColor: '#1890ff', 
            borderRadius: '8px', 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'center' 
          }}>
            <FileTextOutlined style={{ color: 'white', fontSize: '18px' }} />
          </div>
          <span style={{ fontWeight: 'bold', color: '#262626' }}>Claims MS</span>
        </div>
        {user && (
          <div style={{ marginTop: '8px', fontSize: '12px', color: '#8c8c8c' }}>
            {user.firstName} {user.lastName} | {user.role === 1 ? 'Employee' : user.role === 2 ? 'Agent' : user.role === 3 ? 'Manager' : 'Admin'}
          </div>
        )}
      </div>
      
      <Menu
        mode="inline"
        selectedKeys={getSelectedKeys()}
        defaultOpenKeys={getOpenKeys()}
        items={menuItems}
        onClick={handleMenuClick}
        style={{ borderRight: 'none', paddingTop: '16px' }}
      />
    </Sider>
  );
};