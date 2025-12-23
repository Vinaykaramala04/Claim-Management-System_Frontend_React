import React, { useEffect } from 'react';
import { Form, Input, Button, Card, Alert, Typography, Divider, Space, Tag } from 'antd';
import { 
  UserOutlined, 
  LockOutlined, 
  SafetyCertificateOutlined,
  FileProtectOutlined,
  DollarCircleOutlined,
  ClockCircleOutlined,
  CheckCircleOutlined,
  TeamOutlined,
  AuditOutlined
} from '@ant-design/icons';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, useLocation } from 'react-router-dom';
import type { RootState, AppDispatch } from '../../store/store';
import { loginAsync, clearError } from '../../store/slices/authSlice';
import type { LoginRequestDto } from '../../types/auth.types';

const { Title, Text } = Typography;

export const Login: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();
  const location = useLocation();
  const { loading, error, isAuthenticated } = useSelector((state: RootState) => state.auth);

  const from = (location.state as any)?.from?.pathname || '/dashboard';

  useEffect(() => {
    dispatch(clearError());
  }, [dispatch]);

  useEffect(() => {
    if (isAuthenticated) {
      navigate(from, { replace: true });
    }
  }, [isAuthenticated, navigate, from]);

  console.log('Auth state:', { loading, error, isAuthenticated });
  const [form] = Form.useForm();

  const onFinish = async (values: LoginRequestDto) => {
    console.log('Login attempt with:', values);
    try {
      const result = await dispatch(loginAsync(values)).unwrap();
      console.log('Login success:', result);
      navigate(from, { replace: true });
    } catch (error) {
      console.log('Login error caught:', error);
      // Error should be in Redux state now
    }
  };

  const onFinishFailed = (errorInfo: any) => {
    console.log('Form validation failed:', errorInfo);
  };

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '20px'
    }}>
      <div style={{ width: '100%', maxWidth: '900px', display: 'flex', gap: '40px' }}>
        {/* Left Side - Claims Management Showcase */}
        <div style={{ 
          flex: 1, 
          display: 'flex', 
          flexDirection: 'column', 
          justifyContent: 'center',
          color: 'white',
          position: 'relative'
        }}>
          {/* Background Pattern */}
          <div style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundImage: `
              radial-gradient(circle at 20% 20%, rgba(255,255,255,0.1) 1px, transparent 1px),
              radial-gradient(circle at 80% 80%, rgba(255,255,255,0.1) 1px, transparent 1px),
              radial-gradient(circle at 40% 40%, rgba(255,255,255,0.05) 1px, transparent 1px)
            `,
            backgroundSize: '50px 50px, 30px 30px, 70px 70px'
          }} />
          
          <div style={{
            background: 'rgba(255,255,255,0.1)',
            backdropFilter: 'blur(10px)',
            borderRadius: '20px',
            padding: '40px',
            border: '1px solid rgba(255,255,255,0.2)',
            position: 'relative',
            zIndex: 1
          }}>
            {/* Main Logo */}
            <div style={{
              background: 'linear-gradient(135deg, #1890ff, #722ed1)',
              width: '80px',
              height: '80px',
              borderRadius: '20px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 24px',
              boxShadow: '0 8px 32px rgba(0,0,0,0.3)'
            }}>
              <FileProtectOutlined style={{ fontSize: '40px', color: 'white' }} />
            </div>
            
            <Title level={1} style={{ color: 'white', marginBottom: '16px', fontSize: '32px' }}>
              Claims Management
            </Title>
            <Text style={{ fontSize: '18px', color: 'rgba(255,255,255,0.9)', marginBottom: '32px', display: 'block' }}>
              Comprehensive insurance claim processing and management platform
            </Text>

            {/* Feature Icons Grid */}
            <div style={{ 
              display: 'grid', 
              gridTemplateColumns: 'repeat(2, 1fr)', 
              gap: '20px', 
              marginBottom: '32px' 
            }}>
              <div style={{ textAlign: 'center' }}>
                <div style={{
                  background: 'rgba(255,255,255,0.15)',
                  width: '50px',
                  height: '50px',
                  borderRadius: '12px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  margin: '0 auto 8px'
                }}>
                  <AuditOutlined style={{ fontSize: '24px', color: 'white' }} />
                </div>
                <Text style={{ color: 'rgba(255,255,255,0.9)', fontSize: '12px' }}>Claim Processing</Text>
              </div>
              
              <div style={{ textAlign: 'center' }}>
                <div style={{
                  background: 'rgba(255,255,255,0.15)',
                  width: '50px',
                  height: '50px',
                  borderRadius: '12px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  margin: '0 auto 8px'
                }}>
                  <DollarCircleOutlined style={{ fontSize: '24px', color: 'white' }} />
                </div>
                <Text style={{ color: 'rgba(255,255,255,0.9)', fontSize: '12px' }}>Payment Tracking</Text>
              </div>
              
              <div style={{ textAlign: 'center' }}>
                <div style={{
                  background: 'rgba(255,255,255,0.15)',
                  width: '50px',
                  height: '50px',
                  borderRadius: '12px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  margin: '0 auto 8px'
                }}>
                  <TeamOutlined style={{ fontSize: '24px', color: 'white' }} />
                </div>
                <Text style={{ color: 'rgba(255,255,255,0.9)', fontSize: '12px' }}>Team Collaboration</Text>
              </div>
              
              <div style={{ textAlign: 'center' }}>
                <div style={{
                  background: 'rgba(255,255,255,0.15)',
                  width: '50px',
                  height: '50px',
                  borderRadius: '12px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  margin: '0 auto 8px'
                }}>
                  <CheckCircleOutlined style={{ fontSize: '24px', color: 'white' }} />
                </div>
                <Text style={{ color: 'rgba(255,255,255,0.9)', fontSize: '12px' }}>Approval Workflow</Text>
              </div>
            </div>

            {/* Statistics */}
            <div style={{ 
              display: 'flex', 
              justifyContent: 'space-between',
              background: 'rgba(255,255,255,0.1)',
              borderRadius: '12px',
              padding: '20px'
            }}>
              <div style={{ textAlign: 'center' }}>
                <Title level={3} style={{ color: 'white', margin: 0, fontSize: '24px' }}>2,500+</Title>
                <Text style={{ color: 'rgba(255,255,255,0.8)', fontSize: '12px' }}>Claims Processed</Text>
              </div>
              <div style={{ textAlign: 'center' }}>
                <Title level={3} style={{ color: 'white', margin: 0, fontSize: '24px' }}>98%</Title>
                <Text style={{ color: 'rgba(255,255,255,0.8)', fontSize: '12px' }}>Success Rate</Text>
              </div>
              <div style={{ textAlign: 'center' }}>
                <Title level={3} style={{ color: 'white', margin: 0, fontSize: '24px' }}>24/7</Title>
                <Text style={{ color: 'rgba(255,255,255,0.8)', fontSize: '12px' }}>Support</Text>
              </div>
            </div>

            {/* Process Flow Indicator */}
            <div style={{ marginTop: '24px', textAlign: 'center' }}>
              <Text style={{ color: 'rgba(255,255,255,0.7)', fontSize: '11px', display: 'block', marginBottom: '8px' }}>
                CLAIM WORKFLOW
              </Text>
              <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '8px' }}>
                <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#52c41a' }} />
                <div style={{ width: '20px', height: '2px', background: 'rgba(255,255,255,0.3)' }} />
                <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#faad14' }} />
                <div style={{ width: '20px', height: '2px', background: 'rgba(255,255,255,0.3)' }} />
                <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#1890ff' }} />
                <div style={{ width: '20px', height: '2px', background: 'rgba(255,255,255,0.3)' }} />
                <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#722ed1' }} />
              </div>
              <Text style={{ color: 'rgba(255,255,255,0.6)', fontSize: '10px', marginTop: '4px' }}>
                Submit → Review → Approve → Pay
              </Text>
            </div>
          </div>
        </div>

        {/* Right Side - Login Form */}
        <div style={{ flex: 1, display: 'flex', alignItems: 'center' }}>
          <Card 
            style={{
              width: '100%',
              borderRadius: '16px',
              boxShadow: '0 20px 40px rgba(0,0,0,0.1)',
              border: 'none'
            }}
            styles={{ body: { padding: '40px' } }}
          >
            <div style={{ textAlign: 'center', marginBottom: '32px' }}>
              <Title level={2} style={{ marginBottom: '8px' }}>Welcome Back</Title>
              <Text type="secondary">Sign in to access your dashboard</Text>
              {error && <div style={{color: 'red', marginTop: '8px'}}>Error: {error}</div>}
            </div>

            {error && (
              <Alert
                message="Login Failed"
                description={error}
                type="error"
                showIcon
                closable
                onClose={() => dispatch(clearError())}
                style={{ marginBottom: '24px' }}
              />
            )}

            <Form
              form={form}
              name="login"
              onFinish={onFinish}
              onFinishFailed={onFinishFailed}
              layout="vertical"
              size="large"
              disabled={loading}
              preserve
              validateTrigger="onSubmit"
            >
              <Form.Item
                name="email"
                label="Email Address"
                rules={[
                  { required: true, message: 'Please enter your email!' },
                  { type: 'email', message: 'Please enter a valid email!' },
                ]}
              >
                <Input
                  prefix={<UserOutlined style={{ color: '#bfbfbf' }} />}
                  placeholder="Enter your email address"
                  autoComplete="email"
                  style={{ borderRadius: '8px' }}
                />
              </Form.Item>

              <Form.Item
                name="password"
                label="Password"
                rules={[
                  { required: true, message: 'Please enter your password!' },
                ]}
              >
                <Input.Password
                  prefix={<LockOutlined style={{ color: '#bfbfbf' }} />}
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  style={{ borderRadius: '8px' }}
                />
              </Form.Item>

              <Form.Item style={{ marginBottom: '16px' }}>
                <Button
                  type="primary"
                  htmlType="submit"
                  block
                  loading={loading}
                  disabled={loading}
                  style={{
                    height: '48px',
                    borderRadius: '8px',
                    fontSize: '16px',
                    fontWeight: '500'
                  }}
                >
                  {loading ? 'Signing In...' : 'Sign In'}
                </Button>
              </Form.Item>
            </Form>
          </Card>
        </div>
      </div>
    </div>
  );
};