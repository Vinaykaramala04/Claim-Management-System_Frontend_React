import React, { useEffect, useState } from 'react';
import { Card, Typography, Table, Button, Modal, Form, Input, InputNumber, Switch, message, Space, Tag, Popconfirm, Alert } from 'antd';
import { PlusOutlined, EditOutlined, DatabaseOutlined } from '@ant-design/icons';
import { categoryService, type CategoryResponseDto, type CategoryCreateDto } from '../../services/categoryService';
import { adminService } from '../../services/adminService';

const { Title } = Typography;
const { TextArea } = Input;

export const CategoryManagement: React.FC = () => {
  const [categories, setCategories] = useState<CategoryResponseDto[]>([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingCategory, setEditingCategory] = useState<CategoryResponseDto | null>(null);
  const [form] = Form.useForm();

  const fetchCategories = async () => {
    setLoading(true);
    try {
      const data = await categoryService.getAllCategories();
      setCategories(data);
    } catch (error) {
      message.error('Failed to fetch categories');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const handleCreate = () => {
    setEditingCategory(null);
    form.resetFields();
    form.setFieldsValue({ requiresApproval: true });
    setModalVisible(true);
  };

  const handleEdit = (category: CategoryResponseDto) => {
    setEditingCategory(category);
    form.setFieldsValue({
      name: category.name,
      description: category.description,
      maxAmount: category.maxAmount,
      requiresApproval: category.requiresApproval
    });
    setModalVisible(true);
  };

  const handleSeedData = async () => {
    try {
      const result = await adminService.seedCategories();
      message.success(`${result.message} (${result.count} categories)`);
      fetchCategories();
    } catch (error) {
      message.error('Failed to seed categories');
    }
  };

  const handleSubmit = async (values: CategoryCreateDto) => {
    try {
      if (editingCategory) {
        await categoryService.updateCategory(editingCategory.categoryId, values);
        message.success('Category updated successfully');
      } else {
        await categoryService.createCategory(values);
        message.success('Category created successfully');
      }
      setModalVisible(false);
      fetchCategories();
    } catch (error) {
      message.error(editingCategory ? 'Failed to update category' : 'Failed to create category');
    }
  };

  const columns = [
    {
      title: 'Name',
      dataIndex: 'name',
      key: 'name'
    },
    {
      title: 'Description',
      dataIndex: 'description',
      key: 'description',
      render: (description: string) => description || '-'
    },
    {
      title: 'Max Amount',
      dataIndex: 'maxAmount',
      key: 'maxAmount',
      render: (amount: number) => amount ? `$${amount.toLocaleString()}` : 'No limit'
    },
    {
      title: 'Requires Approval',
      dataIndex: 'requiresApproval',
      key: 'requiresApproval',
      render: (requiresApproval: boolean) => (
        <Tag color={requiresApproval ? 'orange' : 'green'}>
          {requiresApproval ? 'Yes' : 'No'}
        </Tag>
      )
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
      render: (record: CategoryResponseDto) => (
        <Space>
          <Button
            type="primary"
            size="small"
            icon={<EditOutlined />}
            onClick={() => handleEdit(record)}
          >
            Edit
          </Button>
        </Space>
      )
    }
  ];

  return (
    <div>
      <div style={{ marginBottom: 24, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <Title level={2} style={{ marginBottom: 0 }}>Category Management</Title>
          <p style={{ color: '#666' }}>Manage claim categories and types</p>
        </div>
        <Space>
          <Button icon={<DatabaseOutlined />} onClick={handleSeedData}>
            Seed Sample Data
          </Button>
          <Button type="primary" icon={<PlusOutlined />} onClick={handleCreate}>
            Add Category
          </Button>
        </Space>
      </div>
      
      {categories.length === 0 && (
        <Alert
          message="No Categories Found"
          description="Click 'Seed Sample Data' to populate with default categories, or 'Add Category' to create your own."
          type="info"
          showIcon
          style={{ marginBottom: 16 }}
        />
      )}
      
      <Card>
        <Table
          columns={columns}
          dataSource={categories}
          rowKey="categoryId"
          loading={loading}
          pagination={{ pageSize: 10 }}
        />
      </Card>

      <Modal
        title={editingCategory ? 'Edit Category' : 'Create Category'}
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
            name="name"
            label="Category Name"
            rules={[{ required: true, message: 'Please enter category name' }]}
          >
            <Input placeholder="Enter category name" />
          </Form.Item>

          <Form.Item
            name="description"
            label="Description"
          >
            <TextArea rows={3} placeholder="Enter category description" />
          </Form.Item>

          <Form.Item
            name="maxAmount"
            label="Maximum Amount"
            help="Leave empty for no limit"
          >
            <InputNumber
              style={{ width: '100%' }}
              min={0}
              precision={2}
              placeholder="Enter maximum amount"
              prefix="$"
            />
          </Form.Item>

          <Form.Item
            name="requiresApproval"
            label="Requires Approval"
            valuePropName="checked"
          >
            <Switch />
          </Form.Item>

          <Form.Item style={{ marginBottom: 0, textAlign: 'right' }}>
            <Space>
              <Button onClick={() => setModalVisible(false)}>Cancel</Button>
              <Button type="primary" htmlType="submit">
                {editingCategory ? 'Update' : 'Create'}
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};