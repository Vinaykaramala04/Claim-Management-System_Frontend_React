import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { Card, Alert } from 'antd';
import { Layout } from './components/layout/Layout';
import { ProtectedRoute } from './components/layout/ProtectedRoute';
import { Login } from './pages/auth/Login';
import { Dashboard } from './pages/dashboard/Dashboard';
import { ClaimsList } from './pages/claims/ClaimsList';
import { CreateClaim } from './pages/claims/CreateClaim';
import { ClaimDetails } from './pages/claims/ClaimDetails';
import { MyClaims } from './pages/claims/MyClaims';
import { PendingApprovals } from './pages/approvals/PendingApprovals';
import { NotificationsList } from './pages/notifications/NotificationsList';
import { PaymentProcessing } from './pages/admin/PaymentProcessing';
import { UserManagement } from './pages/admin/UserManagement';
import { CategoryManagement } from './pages/admin/CategoryManagement';
import { SystemAnalytics } from './pages/admin/SystemAnalytics';

function App() {
  return (
    <div className="App">
      <Routes>
        {/* Public Routes */}
        <Route path="/login" element={<Login />} />
        
        {/* Protected Routes */}
        <Route path="/*" element={
          <ProtectedRoute>
            <Layout>
              <Routes>
                <Route path="/" element={<Navigate to="/dashboard" replace />} />
                <Route path="/dashboard" element={<Dashboard />} />
                
                {/* Claims Routes */}
                <Route path="/claims/my-claims" element={<MyClaims />} />
                <Route path="/claims/create" element={<CreateClaim />} />
                <Route path="/claims/all" element={<ClaimsList />} />
                <Route path="/claims/under-review" element={<ClaimsList />} />
                <Route path="/claims/payment-processing" element={<PaymentProcessing />} />
                <Route path="/claims/:id" element={<ClaimDetails />} />
                
                {/* Legacy route redirect */}
                <Route path="/claims" element={<Navigate to="/claims/my-claims" replace />} />
                
                {/* Approval Routes */}
                <Route path="/approvals" element={<PendingApprovals />} />
                <Route path="/approvals/:id" element={<ClaimDetails />} />
                
                {/* Notification Routes */}
                <Route path="/notifications" element={<NotificationsList />} />
                
                {/* Admin Routes */}
                <Route path="/admin/users" element={<UserManagement />} />
                <Route path="/admin/categories" element={<CategoryManagement />} />
                <Route path="/admin/analytics" element={<SystemAnalytics />} />
                
                {/* Analytics Routes */}
                <Route path="/analytics/team" element={<div><Card><Alert message="Team Analytics - Coming Soon" type="info" /></Card></div>} />
              </Routes>
            </Layout>
          </ProtectedRoute>
        } />
      </Routes>
    </div>
  );
}

export default App;