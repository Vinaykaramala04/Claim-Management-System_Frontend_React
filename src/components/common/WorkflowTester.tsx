import React, { useState } from 'react';
import { Card, Button, Steps, Alert, message } from 'antd';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import type { RootState } from '../../store/store';
import { claimService } from '../../services/claimService';
import { ClaimStatus, ClaimType, Priority } from '../../types/enums';

export const WorkflowTester: React.FC = () => {
  const { user } = useSelector((state: RootState) => state.auth);
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState(0);
  const [testClaimId, setTestClaimId] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);

  const createTestClaim = async () => {
    try {
      setLoading(true);
      const testClaim = {
        claimType: ClaimType.Health,
        categoryId: 1,
        title: 'Health Insurance Claim - Medical Treatment',
        description: 'Insurance claim for medical treatment and hospital expenses',
        amount: 2500.00,
        priority: Priority.High,
        incidentDate: new Date().toISOString().split('T')[0]
      };

      const createdClaim = await claimService.createClaim(testClaim);
      setTestClaimId(createdClaim.claimId);
      setCurrentStep(1);
      message.success('Test claim created successfully!');
    } catch (error: any) {
      message.error(error?.message || 'Failed to create test claim');
    } finally {
      setLoading(false);
    }
  };

  const markUnderReview = async () => {
    if (!testClaimId) return;
    try {
      setLoading(true);
      await claimService.updateClaimStatus(testClaimId, ClaimStatus.UnderReview, 'Marked for review by agent');
      setCurrentStep(2);
      message.success('Claim marked as under review!');
    } catch (error: any) {
      message.error(error?.message || 'Failed to mark claim under review');
    } finally {
      setLoading(false);
    }
  };

  const approveClaim = async () => {
    if (!testClaimId) return;
    try {
      setLoading(true);
      await claimService.updateClaimStatus(testClaimId, ClaimStatus.Approved, 'Approved for payment processing test');
      setCurrentStep(3);
      message.success('Claim approved! Now check Payment Processing page.');
    } catch (error: any) {
      message.error(error?.message || 'Failed to approve claim');
    } finally {
      setLoading(false);
    }
  };

  const goToPaymentProcessing = () => {
    navigate('/claims/payment-processing');
  };

  const steps = [
    {
      title: 'Create Test Claim',
      description: 'Create a sample claim for testing',
      action: createTestClaim,
      buttonText: 'Create Test Claim',
      canExecute: true
    },
    {
      title: 'Mark Under Review',
      description: 'Agent marks claim for review',
      action: markUnderReview,
      buttonText: 'Mark Under Review',
      canExecute: user?.role >= 2 && testClaimId !== null
    },
    {
      title: 'Approve Claim',
      description: 'Manager/Admin approves the claim',
      action: approveClaim,
      buttonText: 'Approve Claim',
      canExecute: user?.role >= 3 && testClaimId !== null
    },
    {
      title: 'Process Payment',
      description: 'Go to Payment Processing page to complete workflow',
      action: goToPaymentProcessing,
      buttonText: 'Go to Payment Processing',
      canExecute: user?.role === 4
    }
  ];

  return (
    <Card title="Payment Processing Workflow Tester" style={{ margin: '24px' }}>
      <Alert
        message="Test the Complete Payment Workflow"
        description="This tool helps you create test data to verify the payment processing functionality."
        type="info"
        showIcon
        style={{ marginBottom: 24 }}
      />

      <Steps current={currentStep} direction="vertical">
        {steps.map((step, index) => (
          <Steps.Step
            key={index}
            title={step.title}
            description={
              <div>
                <p>{step.description}</p>
                {index === currentStep && step.canExecute && (
                  <Button
                    type="primary"
                    onClick={step.action}
                    loading={loading}
                    style={{ marginTop: 8 }}
                  >
                    {step.buttonText}
                  </Button>
                )}
                {index === currentStep && !step.canExecute && (
                  <Alert
                    message="Insufficient Permissions"
                    description={`You need ${index === 1 ? 'Agent' : index === 2 ? 'Manager' : 'Admin'} role to perform this action.`}
                    type="warning"
                    showIcon
                    style={{ marginTop: 8 }}
                  />
                )}
              </div>
            }
          />
        ))}
      </Steps>

      {testClaimId && (
        <Alert
          message={`Test Claim Created: ID ${testClaimId}`}
          description="You can track this claim through the workflow or view it in the claims list."
          type="success"
          showIcon
          style={{ marginTop: 24 }}
        />
      )}
    </Card>
  );
};