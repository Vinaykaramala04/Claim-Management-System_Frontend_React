import React, { useEffect, useState } from 'react';
import { Card, Typography, Table, Button, Modal, Form, Input, Select, message, Space, Tag, Popconfirm, Alert } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined, DatabaseOutlined } from '@ant-design/icons';
import { userService, type UserResponseDto, type UserCreateDto, type UserUpdateDto } from '../../services/userService';
import { adminService } from '../../services/adminService';

const { Title } = Typography;
const { Option } = Select;

interface UserFormData {
  firstName: string;
  lastName: string;
  email: string;
  password?: string;
  role: number;
  departmentId?: number;
  phoneNumber?: string;
  isActive?: boolean;
}

export const UserManagement: React.FC = () => {
  const [users, setUsers] = useState<UserResponseDto[]>([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingUser, setEditingUser] = useState<UserResponseDto | null>(null);
  const [form] = Form.useForm();

  const roleOptions = [
    { value: 1, label: 'Employee' },
    { value: 2, label: 'Agent' },
    { value: 3, label: 'Manager' },
    { value: 4, label: 'Admin' }
  ];

  const getRoleColor = (role: string) => {
    switch (role) {
      case 'Admin': return 'red';
      case 'Manager': return 'orange';
      case 'Agent': return 'blue';
      default: return 'green';
    }
  };

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const data = await userService.getAllUsers();
      setUsers(data);
    } catch (error) {
      message.error('Failed to fetch users');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleSeedUsers = async () => {
    try {
      const result = await adminService.seedUsers();
      message.success(`${result.message} (${result.created}/${result.total} users)`);
      fetchUsers();
    } catch (error) {
      message.error('Failed to seed users');
    }
  };

  const handleCreate = () => {
    setEditingUser(null);
    form.resetFields();
    form.setFieldsValue({ role: 1, isActive: true });
    setModalVisible(true);
  };

  const handleEdit = (user: UserResponseDto) => {
    setEditingUser(user);
    form.setFieldsValue({
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      role: getRoleValue(user.role),
      departmentId: user.departmentId,
      phoneNumber: user.phoneNumber,
      isActive: user.isActive
    });
    setModalVisible(true);
  };

  const getRoleValue = (roleString: string): number => {
    switch (roleString) {
      case 'Employee': return 1;
      case 'Agent': return 2;
      case 'Manager': return 3;
      case 'Admin': return 4;
      default: return 1;
    }
  };

  const handleSubmit = async (values: UserFormData) => {
    try {
      if (editingUser) {
        const updateData: UserUpdateDto = {
          firstName: values.firstName,
          lastName: values.lastName,
          email: values.email,
          role: values.role,
          departmentId: values.departmentId,
          phoneNumber: values.phoneNumber,
          isActive: values.isActive ?? true
        };
        await userService.updateUser(editingUser.userId, updateData);
        message.success('User updated successfully');
      } else {
        const createData: UserCreateDto = {
          firstName: values.firstName,
          lastName: values.lastName,
          email: values.email,
          password: values.password!,
          role: values.role.toString(),
          departmentId: values.departmentId,
          phoneNumber: values.phoneNumber
        };
        await userService.createUser(createData);
        message.success('User created successfully');
      }
      setModalVisible(false);
      fetchUsers();
    } catch (error) {
      message.error(editingUser ? 'Failed to update user' : 'Failed to create user');
    }
  };

  const handleDeactivate = async (userId: number) => {
    try {
      await userService.deactivateUser(userId);
      message.success('User deactivated successfully');
      fetchUsers();
    } catch (error) {
      message.error('Failed to deactivate user');
    }
  };

  const columns = [
    {
      title: 'Name',
      key: 'name',
      render: (record: UserResponseDto) => `${record.firstName} ${record.lastName}`
    },
    {
      title: 'Email',
      dataIndex: 'email',
      key: 'email'
    },
    {
      title: 'Role',
      dataIndex: 'role',
      key: 'role',
      render: (role: string) => <Tag color={getRoleColor(role)}>{role}</Tag>
    },
    {
      title: 'Phone',
      dataIndex: 'phoneNumber',
      key: 'phoneNumber',
      render: (phone: string) => phone || '-'
    },
    {
      title: 'Status',
      dataIndex: 'isActive',
      key: 'isActive',
      render: (isActive: boolean) => (
        <Tag color={isActive ? 'green' : 'red'}>
          {isActive ? 'Active' : 'Inactive'}
        </Tag>
      )
    },
    {
      title: 'Created',
      dataIndex: 'createdAt',
      key: 'createdAt',
      render: (date: string) => new Date(date).toLocaleDateString()
    },
    {
      title: 'Actions',
      key: 'actions',
      render: (record: UserResponseDto) => (
        <Space>
          <Button
            type="primary"
            size="small"
            icon={<EditOutlined />}
            onClick={() => handleEdit(record)}
          >
            Edit
          </Button>
          {record.isActive && (
            <Popconfirm
              title="Are you sure you want to deactivate this user?"
              onConfirm={() => handleDeactivate(record.userId)}
              okText="Yes"
              cancelText="No"
            >
              <Button
                danger
                size="small"
                icon={<DeleteOutlined />}
              >
                Deactivate
              </Button>
            </Popconfirm>
          )}
        </Space>
      )
    }
  ];

  return (
    <div>
      <div style={{ marginBottom: 24, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <Title level={2} style={{ marginBottom: 0 }}>User Management</Title>
          <p style={{ color: '#666' }}>Manage system users and roles</p>
        </div>
        <Space>
          <Button icon={<DatabaseOutlined />} onClick={handleSeedUsers}>
            Seed Sample Users
          </Button>
          <Button type="primary" icon={<PlusOutlined />} onClick={handleCreate}>
            Add User
          </Button>
        </Space>
      </div>
      
      {users.length === 0 && (
        <Alert
          message="No Users Found"
          description="Click 'Seed Sample Users' to populate with test users, or 'Add User' to create your own."
          type="info"
          showIcon
          style={{ marginBottom: 16 }}
        />
      )}
      
      <Card>
        <Table
          columns={columns}
          dataSource={users}
          rowKey="userId"
          loading={loading}
          pagination={{ pageSize: 10 }}
        />
      </Card>

      <Modal
        title={editingUser ? 'Edit User' : 'Create User'}
        open={modalVisible}
        onCancel={() => setModalVisible(false)}
        footer={null}
        width={600}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSubmit}
        >
          <Form.Item
            name="firstName"
            label="First Name"
            rules={[{ required: true, message: 'Please enter first name' }]}
          >
            <Input placeholder="Enter first name" />
          </Form.Item>

          <Form.Item
            name="lastName"
            label="Last Name"
            rules={[{ required: true, message: 'Please enter last name' }]}
          >
            <Input placeholder="Enter last name" />
          </Form.Item>

          <Form.Item
            name="email"
            label="Email"
            rules={[
              { required: true, message: 'Please enter email' },
              { type: 'email', message: 'Please enter valid email' }
            ]}
          >
            <Input placeholder="Enter email" />
          </Form.Item>

          {!editingUser && (
            <Form.Item
              name="password"
              label="Password"
              rules={[{ required: true, message: 'Please enter password' }]}
            >
              <Input.Password placeholder="Enter password" />
            </Form.Item>
          )}

          <Form.Item
            name="role"
            label="Role"
            rules={[{ required: true, message: 'Please select role' }]}
          >
            <Select placeholder="Select role">
              {roleOptions.map(option => (
                <Option key={option.value} value={option.value}>
                  {option.label}
                </Option>
              ))}
            </Select>
          </Form.Item>

          <Form.Item name="phoneNumber" label="Phone Number">
            <Input placeholder="Enter phone number" />
          </Form.Item>

          {editingUser && (
            <Form.Item name="isActive" label="Status" valuePropName="checked">
              <Select>
                <Option value={true}>Active</Option>
                <Option value={false}>Inactive</Option>
              </Select>
            </Form.Item>
          )}

          <Form.Item style={{ marginBottom: 0, textAlign: 'right' }}>
            <Space>
              <Button onClick={() => setModalVisible(false)}>Cancel</Button>
              <Button type="primary" htmlType="submit">
                {editingUser ? 'Update' : 'Create'}
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};