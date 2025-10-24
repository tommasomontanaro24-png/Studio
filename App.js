import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';

// Layout components
import Layout from './components/Layout/Layout';
import AuthLayout from './components/Layout/AuthLayout';

// Public pages
import Login from './pages/Auth/Login';
import Register from './pages/Auth/Register';
import ForgotPassword from './pages/Auth/ForgotPassword';

// Protected pages
import Dashboard from './pages/Dashboard/Dashboard';
import Companies from './pages/Companies/Companies';
import Employees from './pages/Employees/Employees';
import Payroll from './pages/Payroll/Payroll';
import Attendance from './pages/Attendance/Attendance';
import Documents from './pages/Documents/Documents';
import Reports from './pages/Reports/Reports';
import Settings from './pages/Settings/Settings';
import Messages from './pages/Messages/Messages';
import Notifications from './pages/Notifications/Notifications';

// Company portal pages
import CompanyDashboard from './pages/CompanyPortal/Dashboard';
import CompanyEmployees from './pages/CompanyPortal/Employees';
import CompanyPayroll from './pages/CompanyPortal/Payroll';
import CompanyDocuments from './pages/CompanyPortal/Documents';

// Loading component
import LoadingSpinner from './components/UI/LoadingSpinner';

function App() {
  const { user, loading } = useAuth();

  if (loading) {
    return <LoadingSpinner />;
  }

  // Public routes
  if (!user) {
    return (
      <AuthLayout>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="*" element={<Navigate to="/login" />} />
        </Routes>
      </AuthLayout>
    );
  }

  // Company portal routes
  if (user.role === 'HR_COMPANY') {
    return (
      <Layout>
        <Routes>
          <Route path="/" element={<CompanyDashboard />} />
          <Route path="/employees" element={<CompanyEmployees />} />
          <Route path="/payroll" element={<CompanyPayroll />} />
          <Route path="/documents" element={<CompanyDocuments />} />
          <Route path="/messages" element={<Messages />} />
          <Route path="/notifications" element={<Notifications />} />
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </Layout>
    );
  }

  // Employee portal routes
  if (user.role === 'EMPLOYEE') {
    return (
      <Layout>
        <Routes>
          <Route path="/" element={<CompanyDashboard />} />
          <Route path="/payroll" element={<CompanyPayroll />} />
          <Route path="/documents" element={<CompanyDocuments />} />
          <Route path="/messages" element={<Messages />} />
          <Route path="/notifications" element={<Notifications />} />
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </Layout>
    );
  }

  // Admin/Operator routes
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/companies" element={<Companies />} />
        <Route path="/employees" element={<Employees />} />
        <Route path="/payroll" element={<Payroll />} />
        <Route path="/attendance" element={<Attendance />} />
        <Route path="/documents" element={<Documents />} />
        <Route path="/reports" element={<Reports />} />
        <Route path="/settings" element={<Settings />} />
        <Route path="/messages" element={<Messages />} />
        <Route path="/notifications" element={<Notifications />} />
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </Layout>
  );
}

export default App;