import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import ApplicationForm from './pages/ApplicationForm';
import AdminDashboard from './pages/AdminDashboard';
import LeaderDashboard from './pages/LeaderDashboard';
import CentreDashboard from './pages/CentreDashboard';
import GuestHome from './pages/GuestHome';
import FormSelection from './pages/FormSelection';
import DocumentsPage from './pages/DocumentsPage';
import Login from './pages/Login';
import ManagePrograms from './pages/ManagePrograms';
import ProgramModuleManagement from './pages/ProgramModuleManagement';
import ProgramApplications from './pages/ProgramApplications';
import RegisterLeader from './pages/RegisterLeader';
import IntakesPage from './pages/IntakesPage';
import PrivateRoute from './components/PrivateRoute';

export default function App() {
  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/" element={<GuestHome />} />
      <Route path="/select-form" element={<FormSelection />} />
      <Route path="/apply/program-leader" element={<ApplicationForm formHeading="Application for Program Leader" applicationType="Program Leader" submissionEndpoint="/applications" />} />
      <Route path="/apply/centre-tutor" element={<ApplicationForm formHeading="Application for Approved Centre Tutor / Supervisor" applicationType="Centre Tutor" submissionEndpoint="/applications" />} />
      <Route path="/apply/module-leader" element={<ApplicationForm formHeading="Application for Module Leader" applicationType="Module Leader" submissionEndpoint="/applications" />} />
      <Route path="/documents" element={<DocumentsPage />} />
      <Route path="/login" element={<Login />} />

      {/* Admin-Only Protected Routes */}
      <Route path="/admin" element={<PrivateRoute role="Admin"><AdminDashboard /></PrivateRoute>} />
      <Route path="/admin/:category" element={<PrivateRoute role="Admin"><AdminDashboard /></PrivateRoute>} />
      <Route path="/admin/programs" element={<PrivateRoute role="Admin"><ManagePrograms /></PrivateRoute>} />
      <Route path="/admin/programs-modules" element={<PrivateRoute role="Admin"><ProgramModuleManagement /></PrivateRoute>} />
      <Route path="/admin/programs/:programId" element={<PrivateRoute role="Admin"><ProgramApplications /></PrivateRoute>} />
      <Route path="/admin/register-leader" element={<PrivateRoute role="Admin"><RegisterLeader /></PrivateRoute>} />
      <Route path="/admin/intakes" element={<PrivateRoute role="Admin"><IntakesPage /></PrivateRoute>} />

      {/* Leader-Only Protected Routes */}
      <Route path="/leader" element={<PrivateRoute role="Leader"><LeaderDashboard /></PrivateRoute>} />
      <Route path="/leader/:category" element={<PrivateRoute role="Leader"><LeaderDashboard /></PrivateRoute>} />

      {/* Centre Dashboard */}
      <Route path="/centre" element={<CentreDashboard />} />

      {/* Catch-all → home */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}