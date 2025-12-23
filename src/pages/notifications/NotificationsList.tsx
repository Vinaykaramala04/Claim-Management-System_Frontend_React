import React, { useEffect, useState } from 'react';
import { Card, Typography, List, Button, Badge, Tag, Space, Spin, message, Empty } from 'antd';
import { BellOutlined, CheckOutlined, DeleteOutlined, EyeOutlined } from '@ant-design/icons';
import { notificationService, type NotificationResponseDto } from '../../services/notificationService';
import { NotificationType } from '../../types/enums';
import { useNavigate } from 'react-router-dom';

const { Title } = Typography;

export const NotificationsList: React.FC = () => {
  const navigate = useNavigate();
  const [notifications, setNotifications] = useState<NotificationResponseDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<number | null>(null);

  useEffect(() => {
    fetchNotifications();
  }, []);

  const fetchNotifications = async () => {
    try {
      setLoading(true);
      const data = await notificationService.getAllNotifications();
      setNotifications(data);
    } catch (error) {
      console.error('Failed to fetch notifications:', error);
      message.error('Failed to load notifications');
    } finally {
      setLoading(false);
    }
  };

  const handleMarkAsRead = async (id: number) => {
    try {
      setActionLoading(id);
      await notificationService.markAsRead(id);
      setNotifications(prev => 
        prev.map(notif => 
          notif.notificationId === id ? { ...notif, isRead: true } : notif
        )
      );
      message.success('Notification marked as read');
    } catch (error) {
      message.error('Failed to mark as read');
    } finally {
      setActionLoading(null);
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      setLoading(true);
      await notificationService.markAllAsRead();
      setNotifications(prev => prev.map(notif => ({ ...notif, isRead: true })));
      message.success('All notifications marked as read');
    } catch (error) {
      message.error('Failed to mark all as read');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: number) => {
    try {
      setActionLoading(id);
      await notificationService.deleteNotification(id);
      setNotifications(prev => prev.filter(notif => notif.notificationId !== id));
      message.success('Notification deleted');
    } catch (error) {
      message.error('Failed to delete notification');
    } finally {
      setActionLoading(null);
    }
  };

  const handleViewClaim = (claimId?: number) => {
    if (claimId) {
      navigate(`/claims/${claimId}`);
    }
  };

  const getNotificationTypeColor = (type: NotificationType) => {
    switch (type) {
      case NotificationType.ClaimSubmitted: return 'blue';
      case NotificationType.ClaimApproved: return 'green';
      case NotificationType.ClaimRejected: return 'red';
      case NotificationType.ClaimPaid: return 'purple';
      case NotificationType.ApprovalRequired: return 'orange';
      case NotificationType.SLABreach: return 'red';
      case NotificationType.DocumentRequired: return 'yellow';
      default: return 'default';
    }
  };

  const getNotificationTypeText = (type: NotificationType) => {
    switch (type) {
      case NotificationType.ClaimSubmitted: return 'Claim Submitted';
      case NotificationType.ClaimApproved: return 'Claim Approved';
      case NotificationType.ClaimRejected: return 'Claim Rejected';
      case NotificationType.ClaimPaid: return 'Claim Paid';
      case NotificationType.ApprovalRequired: return 'Approval Required';
      case NotificationType.SLABreach: return 'SLA Breach';
      case NotificationType.DocumentRequired: return 'Document Required';
      default: return 'Notification';
    }
  };

  const unreadCount = notifications.filter(n => !n.isRead).length;

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh' }}>
        <Spin size="large" />
      </div>
    );
  }

  return (
    <div>
      <div style={{ marginBottom: 24, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <Title level={2} style={{ marginBottom: 0 }}>
            Notifications
            {unreadCount > 0 && (
              <Badge count={unreadCount} style={{ marginLeft: 8 }} />
            )}
          </Title>
          <p style={{ color: '#666', marginBottom: 0 }}>Stay updated with your claims and system notifications</p>
        </div>
        {unreadCount > 0 && (
          <Button 
            type="primary" 
            icon={<CheckOutlined />}
            onClick={handleMarkAllAsRead}
            loading={loading}
          >
            Mark All as Read
          </Button>
        )}
      </div>

      <Card style={{ borderRadius: '8px' }}>
        {notifications.length === 0 ? (
          <Empty description="No notifications found" />
        ) : (
          <List
            itemLayout="vertical"
            dataSource={notifications}
            renderItem={(notification) => {
              const actions = [];
              
              if (notification.claimId) {
                actions.push(
                  <Button
                    key="view"
                    type="link"
                    icon={<EyeOutlined />}
                    onClick={() => handleViewClaim(notification.claimId)}
                    size="small"
                  >
                    View Claim
                  </Button>
                );
              }
              
              if (!notification.isRead) {
                actions.push(
                  <Button
                    key="read"
                    type="link"
                    icon={<CheckOutlined />}
                    onClick={() => handleMarkAsRead(notification.notificationId)}
                    loading={actionLoading === notification.notificationId}
                    size="small"
                  >
                    Mark as Read
                  </Button>
                );
              }
              
              actions.push(
                <Button
                  key="delete"
                  type="link"
                  danger
                  icon={<DeleteOutlined />}
                  onClick={() => handleDelete(notification.notificationId)}
                  loading={actionLoading === notification.notificationId}
                  size="small"
                >
                  Delete
                </Button>
              );

              return (
                <List.Item
                  key={notification.notificationId}
                  style={{
                    backgroundColor: notification.isRead ? 'transparent' : '#f6ffed',
                    padding: '16px',
                    borderRadius: '6px',
                    marginBottom: '8px',
                    border: notification.isRead ? '1px solid #f0f0f0' : '1px solid #b7eb8f',
                  }}
                  actions={actions}
                >
                  <List.Item.Meta
                    avatar={<BellOutlined style={{ fontSize: '20px', color: '#1890ff' }} />}
                    title={
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <span style={{ fontWeight: notification.isRead ? 'normal' : 'bold' }}>
                          {notification.title}
                        </span>
                        <Tag color={getNotificationTypeColor(notification.type)} size="small">
                          {getNotificationTypeText(notification.type)}
                        </Tag>
                        {!notification.isRead && (
                          <Badge status="processing" text="New" />
                        )}
                      </div>
                    }
                    description={
                      <div>
                        <p style={{ margin: '8px 0', color: notification.isRead ? '#666' : '#333' }}>
                          {notification.message}
                        </p>
                        <small style={{ color: '#999' }}>
                          {new Date(notification.createdAt).toLocaleString()}
                        </small>
                      </div>
                    }
                  />
                </List.Item>
              );
            }}
            pagination={{
              pageSize: 10,
              showSizeChanger: true,
              showQuickJumper: true,
              showTotal: (total, range) => `${range[0]}-${range[1]} of ${total} notifications`,
            }}
          />
        )}
      </Card>
    </div>
  );
};