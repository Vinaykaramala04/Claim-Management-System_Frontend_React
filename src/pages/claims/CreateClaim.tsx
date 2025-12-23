import React, { useEffect, useState } from 'react';
import { Card, Typography, Form, Input, Select, DatePicker, InputNumber, Button, message, Space, AutoComplete } from 'antd';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { BulbOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import type { RootState, AppDispatch } from '../../store/store';
import { createClaimAsync } from '../../store/slices/claimsSlice';
import { categoryService, type CategoryResponseDto } from '../../services/categoryService';

import { ClaimType, Priority, getClaimTypeText, getPriorityText } from '../../types/enums';
import type { ClaimCreateDto } from '../../types/claim.types';

const { Title } = Typography;
const { TextArea } = Input;

export const CreateClaim: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();
  const { loading } = useSelector((state: RootState) => state.claims);

  const [form] = Form.useForm();
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [categories, setCategories] = useState<CategoryResponseDto[]>([]);

  // Fetch categories on component mount
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const data = await categoryService.getActiveCategories();
        setCategories(data);
      } catch (error) {
        message.error('Failed to load categories');
      }
    };
    fetchCategories();
  }, []);

  // AI Smart Categorization with dynamic categories
  const suggestClaimType = () => {
    const title = form.getFieldValue('title') || '';
    const description = form.getFieldValue('description') || '';
    const text = (title + ' ' + description).toLowerCase();

    console.log('AI analyzing text:', text);

    let suggestedCategory = null;

    // Match against dynamic categories
    for (const category of categories) {
      const categoryName = category.name.toLowerCase();
      const categoryDesc = (category.description || '').toLowerCase();
      
      if (text.includes(categoryName) || 
          (categoryDesc && text.includes(categoryDesc)) ||
          // Keep existing keyword matching for common terms
          (categoryName.includes('health') && (text.includes('doctor') || text.includes('hospital') || text.includes('medical'))) ||
          (categoryName.includes('auto') && (text.includes('car') || text.includes('accident') || text.includes('vehicle'))) ||
          (categoryName.includes('property') && (text.includes('house') || text.includes('property') || text.includes('home'))) ||
          (categoryName.includes('travel') && (text.includes('travel') || text.includes('trip') || text.includes('flight'))) ||
          (categoryName.includes('disability') && (text.includes('disability') || text.includes('unable to work')))) {
        suggestedCategory = category.categoryId;
        break;
      }
    }

    console.log('Suggested category:', suggestedCategory);

    if (suggestedCategory) {
      form.setFieldsValue({ categoryId: suggestedCategory });
      const categoryName = categories.find(c => c.categoryId === suggestedCategory)?.name;
      message.success(`AI suggested category: ${categoryName}`);
    } else {
      message.info('AI could not determine category. Please select manually.');
    }
  };

  // AI Smart Auto-Complete with Real AI
  const handleDescriptionChange = async (value: string) => {
    if (value.length < 10) {
      setSuggestions([]);
      return;
    }

    try {
      // Simple AI completion using pattern matching for now
      // You can replace this with OpenAI API call
      const completions = generateAICompletions(value);
      setSuggestions(completions);
    } catch (error) {
      console.error('AI completion error:', error);
    }
  };

  // AI Completion Generator (replace with OpenAI API)
  const generateAICompletions = (text: string): string[] => {
    const lowerText = text.toLowerCase();
    const completions: string[] = [];

    // Smart pattern-based completions
    if (lowerText.includes('went to') && lowerText.includes('doctor')) {
      completions.push(text + ' for chest pain and received treatment');
      completions.push(text + ' for routine checkup and blood work');
      completions.push(text + ' for back pain and got X-rays');
    } else if (lowerText.includes('car') && lowerText.includes('accident')) {
      completions.push(text + ' on the highway and need repairs');
      completions.push(text + ' in parking lot with minor damage');
      completions.push(text + ' at intersection requiring towing');
    } else if (lowerText.includes('house') || lowerText.includes('home')) {
      completions.push(text + ' was damaged by storm and needs repair');
      completions.push(text + ' had water damage from burst pipe');
      completions.push(text + ' experienced fire damage in kitchen');
    } else if (lowerText.includes('flight') || lowerText.includes('travel')) {
      completions.push(text + ' was cancelled and I need compensation');
      completions.push(text + ' was delayed causing missed connections');
      completions.push(text + ' had lost luggage with valuables');
    } else {
      // Generic smart completions based on context
      if (lowerText.includes('need')) {
        completions.push(text + ' immediate medical attention');
        completions.push(text + ' repair work done professionally');
        completions.push(text + ' replacement of damaged items');
      } else if (lowerText.includes('was')) {
        completions.push(text + ' damaged beyond repair');
        completions.push(text + ' stolen from my property');
        completions.push(text + ' destroyed in the incident');
      }
    }

    return completions.slice(0, 3); // Limit to 3 suggestions
  };



  const onFinish = async (values: any, isDraft: boolean = false) => {
    try {
      const claimData: ClaimCreateDto = {
        ...values,
        incidentDate: values.incidentDate.toISOString(),
        status: isDraft ? 1 : 2, // 1 = Draft, 2 = Submitted
      };
      await dispatch(createClaimAsync(claimData)).unwrap();
      message.success(isDraft ? 'Claim saved as draft!' : 'Claim submitted successfully!');
      navigate('/claims/my-claims');
    } catch (error: any) {
      message.error(error || 'Failed to create claim');
    }
  };

  const handleSaveDraft = () => {
    form.validateFields().then(values => {
      onFinish(values, true);
    }).catch(() => {
      message.warning('Please fill in required fields to save as draft');
    });
  };

  const handleSubmit = () => {
    form.validateFields().then(values => {
      onFinish(values, false);
    });
  };

  return (
    <div style={{ maxWidth: '800px', margin: '0 auto' }}>
      <div style={{ marginBottom: 24 }}>
        <Title level={2} style={{ marginBottom: 0 }}>Create New Claim</Title>
        <p style={{ color: '#666' }}>Submit a new insurance claim for approval</p>
      </div>
      <Card style={{ borderRadius: '8px' }}>
        <Form
          form={form}
          layout="vertical"
          disabled={loading}
        >
          <Form.Item
            name="title"
            label="Claim Title"
            rules={[{ required: true, message: 'Please enter claim title' }]}
          >
            <Input placeholder="Enter claim title" />
          </Form.Item>

          <Form.Item
            name="categoryId"
            label="Category"
            rules={[{ required: true, message: 'Please select category' }]}
          >
            <Select placeholder="Select category">
              {categories.map(category => (
                <Select.Option key={category.categoryId} value={category.categoryId}>
                  {category.name}
                  {category.maxAmount && ` (Max: $${category.maxAmount.toLocaleString()})`}
                </Select.Option>
              ))}
            </Select>
          </Form.Item>
          
          <div style={{ marginTop: -16, marginBottom: 24 }}>
            <Button 
              icon={<BulbOutlined />} 
              onClick={suggestClaimType}
              title="AI Suggest Category"
              size="small"
            >
              🤖 AI Suggest Category
            </Button>
          </div>



          <Form.Item
            name="amount"
            label="Amount"
            rules={[{ required: true, message: 'Please enter amount' }]}
          >
            <InputNumber
              style={{ width: '100%' }}
              min={0.01}
              precision={2}
              placeholder="Enter amount"
              prefix="$"
            />
          </Form.Item>

          <Form.Item
            name="priority"
            label="Priority"
            rules={[{ required: true, message: 'Please select priority' }]}
          >
            <Select placeholder="Select priority">
              <Select.Option key={Priority.Low} value={Priority.Low}>{getPriorityText(Priority.Low)}</Select.Option>
              <Select.Option key={Priority.Medium} value={Priority.Medium}>{getPriorityText(Priority.Medium)}</Select.Option>
              <Select.Option key={Priority.High} value={Priority.High}>{getPriorityText(Priority.High)}</Select.Option>
              <Select.Option key={Priority.Critical} value={Priority.Critical}>{getPriorityText(Priority.Critical)}</Select.Option>
            </Select>
          </Form.Item>

          <Form.Item
            name="incidentDate"
            label="Incident Date"
            rules={[{ required: true, message: 'Please select incident date' }]}
          >
            <DatePicker 
              style={{ width: '100%' }} 
              disabledDate={(current) => current && current.isAfter(dayjs(), 'day')}
              placeholder="Select incident date"
            />
          </Form.Item>

          <Form.Item
            name="description"
            label="Description"
            rules={[{ required: true, message: 'Please enter description' }]}
          >
            <AutoComplete
              options={suggestions.map(s => ({ value: s }))}
              onSearch={handleDescriptionChange}
              placeholder="Start typing... AI will suggest completions"
            >
              <TextArea rows={4} />
            </AutoComplete>
          </Form.Item>

          <Form.Item style={{ marginBottom: 0 }}>
            <div style={{ display: 'flex', gap: 12 }}>
              <Button type="primary" onClick={handleSubmit} loading={loading} size="large">
                Submit Claim
              </Button>
              <Button onClick={handleSaveDraft} loading={loading} size="large">
                Save as Draft
              </Button>
              <Button size="large" onClick={() => navigate('/claims/my-claims')}>
                Cancel
              </Button>
            </div>
          </Form.Item>
        </Form>
      </Card>
    </div>
  );
};