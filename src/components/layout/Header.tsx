import React, { useEffect, useState } from 'react';
import { Layout, Avatar, Dropdown, Badge, Button, Space, Typography } from 'antd';
import { UserOutlined, BellOutlined, LogoutOutlined, SettingOutlined, DownOutlined } from '@ant-design/icons';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import type { RootState, AppDispatch } from '../../store/store';
import { logout } from '../../store/slices/authSlice';
import { notificationService } from '../../services/notificationService';

const { Header: AntHeader } = Layout;
const { Text } = Typography;

export const Header: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();
  const { user } = useSelector((state: RootState) => state.auth);
  const [unreadCount, setUnreadCount] = useState(0);

  // Fetch unread notifications count
  useEffect(() => {
    const fetchUnreadCount = async () => {
      try {
        const unreadNotifications = await notificationService.getUnreadNotifications();
        setUnreadCount(unreadNotifications.length);
      } catch (error) {
        console.error('Failed to fetch unread notifications:', error);
      }
    };

    if (user) {
      fetchUnreadCount();
      // Poll every 30 seconds for new notifications
      const interval = setInterval(fetchUnreadCount, 30000);
      return () => clearInterval(interval);
    }
  }, [user]);

  const handleLogout = () => {
    dispatch(logout());
  };

  const handleNotificationClick = () => {
    navigate('/notifications');
  };

  const getRoleText = (role: number) => {
    switch (role) {
      case 1: return 'Employee';
      case 2: return 'Agent';
      case 3: return 'Manager';
      case 4: return 'Admin';
      default: return 'User';
    }
  };

  const getRoleColor = (role: number) => {
    switch (role) {
      case 1: return '#1890ff';
      case 2: return '#52c41a';
      case 3: return '#faad14';
      case 4: return '#f5222d';
      default: return '#666';
    }
  };

  const userMenuItems = [
    {
      key: 'profile',
      icon: <UserOutlined />,
      label: 'My Profile',
    },
    {
      key: 'settings',
      icon: <SettingOutlined />,
      label: 'Settings',
    },
    {
      type: 'divider' as const,
    },
    {
      key: 'logout',
      icon: <LogoutOutlined />,
      label: 'Sign Out',
      onClick: handleLogout,
    },
  ];

  return (
    <AntHeader 
      style={{ 
        background: '#fff', 
        borderBottom: '1px solid #f0f0f0',
        boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
        padding: '0 24px',
        height: '64px',
        lineHeight: '64px'
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', height: '100%' }}>
        {/* Logo/Title */}
        <div style={{ display: 'flex', alignItems: 'center' }}>
          <div style={{ 
            background: 'linear-gradient(135deg, #1890ff, #722ed1)',
            width: '32px',
            height: '32px',
            borderRadius: '8px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            marginRight: '12px'
          }}>
            <span style={{ color: 'white', fontWeight: 'bold', fontSize: '16px' }}>C</span>
          </div>
          <div>
            <Text strong style={{ fontSize: '18px', color: '#262626' }}>
              Claims Management
            </Text>
          </div>
        </div>
        
        {/* Right Side - Notifications & Profile */}
        <Space size="large">
          {/* Notifications */}
          <Badge count={unreadCount} size="small" offset={[-2, 2]}>
            <Button 
              type="text" 
              icon={<BellOutlined style={{ fontSize: '18px' }} />}
              style={{ 
                height: '40px',
                width: '40px',
                borderRadius: '8px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
              onClick={handleNotificationClick}
            />
          </Badge>

          {/* User Profile */}
          <Dropdown 
            menu={{ items: userMenuItems }} 
            placement="bottomRight"
            trigger={['click']}
          >
            <div style={{ 
              display: 'flex', 
              alignItems: 'center', 
              cursor: 'pointer',
              padding: '8px 12px',
              borderRadius: '8px',
              transition: 'background-color 0.2s',
              ':hover': { backgroundColor: '#f5f5f5' }
            }}>
              <Avatar 
                size={32}
                icon={<UserOutlined />}
                style={{ 
                  backgroundColor: getRoleColor(user?.role || 1),
                  marginRight: '8px'
                }}
              />
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start' }}>
                <Text strong style={{ fontSize: '14px', lineHeight: '1.2' }}>
                  {user?.firstName} {user?.lastName}
                </Text>
                <Text 
                  type="secondary" 
                  style={{ 
                    fontSize: '12px', 
                    lineHeight: '1.2',
                    color: getRoleColor(user?.role || 1)
                  }}
                >
                  {getRoleText(user?.role || 1)}
                </Text>
              </div>
              <DownOutlined style={{ fontSize: '12px', marginLeft: '8px', color: '#999' }} />
            </div>
          </Dropdown>
        </Space>
      </div>
    </AntHeader>
  );
};