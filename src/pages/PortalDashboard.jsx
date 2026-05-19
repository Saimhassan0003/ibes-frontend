import React from 'react';
import { BookOpenCheck, FileText, UserCheck, Clock, LogIn } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import DashboardLayout from '../components/DashboardLayout';
import StatCard from '../components/StatCard';

export default function PortalDashboard() {
  const navigate = useNavigate();

  const openCentreTutorForm = () => {
    navigate('/application-form-centre');
  };

  const openModuleLeaderForm = () => {
    navigate('/application-form-module');
  };

  const flowSteps = [
    'User fills Google Form',
    'Admin verifies documents',
    'If approved, forward to Programme Leaders',
    'Programme Leaders review and approve',
    'Final approved form distributed as PDF copies'
  ];

  return (
    <DashboardLayout title="Dashboard">
      <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap', marginBottom: '28px' }}>
        <StatCard title="Total Forms" count={2} />
        <StatCard title="Pending" count={0} />
        <StatCard title="Drafts" count={0} />
        <StatCard title="Submitted" count={0} />
      </div>

      <div
        style={{
          backgroundColor: '#ffffff',
          borderRadius: '14px',
          border: '1px solid #e6edf5',
          boxShadow: '0 10px 24px rgba(15, 23, 42, 0.06)',
          padding: '28px'
        }}
      >
        <h3 style={{ margin: '0 0 18px 0', fontSize: '21px', color: '#1a1f36' }}>
          Tutor / Supervisor Appointment Portal
        </h3>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '14px', marginBottom: '24px' }}>
          <button
            onClick={openCentreTutorForm}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '10px',
              border: '1px solid #d6dce8',
              borderRadius: '12px',
              backgroundColor: '#f8fbff',
              color: '#25314d',
              padding: '16px 14px',
              fontSize: '22px',
              fontWeight: 600,
              cursor: 'pointer'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = '#eef5ff';
              e.currentTarget.style.transform = 'translateY(-2px)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = '#f8fbff';
              e.currentTarget.style.transform = 'translateY(0)';
            }}
          >
            <UserCheck size={20} color="#5f5ecf" />
            <span style={{ fontSize: '30px' }}>Centre Tutor</span>
          </button>

          <button
            onClick={openModuleLeaderForm}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '10px',
              border: '1px solid #d6dce8',
              borderRadius: '12px',
              backgroundColor: '#fefbfa',
              color: '#25314d',
              padding: '16px 14px',
              fontSize: '22px',
              fontWeight: 600,
              cursor: 'pointer'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = '#fff2ec';
              e.currentTarget.style.transform = 'translateY(-2px)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = '#fefbfa';
              e.currentTarget.style.transform = 'translateY(0)';
            }}
          >
            <FileText size={20} color="#e97f62" />
            <span style={{ fontSize: '30px' }}>Module Leader</span>
          </button>
        </div>

        <div style={{ padding: '24px', backgroundColor: '#f0f4ff', borderRadius: '12px', border: '1px solid #dbeafe', marginBottom: '24px', textAlign: 'center' }}>
          <h4 style={{ margin: '0 0 16px 0', color: '#1e40af', fontSize: '16px', fontWeight: 700 }}>Staff & Admin Access</h4>
          <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
            <button
              onClick={() => navigate('/login')}
              style={{
                padding: '10px 24px',
                backgroundColor: '#1e40af',
                color: '#fff',
                border: 'none',
                borderRadius: '8px',
                fontWeight: 600,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '8px'
              }}
            >
              <LogIn size={18} /> Sign In to Portal
            </button>
          </div>
          <p style={{ margin: '12px 0 0 0', fontSize: '12px', color: '#60a5fa' }}>Access restricted to authorized Admin and Programme Leaders.</p>
        </div>

        <div
          style={{
            backgroundColor: '#f8fafc',
            border: '1px solid #e6edf5',
            borderRadius: '12px',
            padding: '18px'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px' }}>
            <BookOpenCheck size={18} color="#4b6ea8" />
            <h4 style={{ margin: 0, fontSize: '16px', color: '#2b3a55' }}>Application Process Flow</h4>
          </div>

          <ol style={{ margin: 0, paddingLeft: '22px', display: 'grid', gap: '8px', color: '#4d5a73', fontSize: '14px', fontWeight: 500 }}>
            {flowSteps.map((step, index) => (
              <li key={step} style={{ lineHeight: 1.45 }}>
                <span>{step}</span>
                {index === 2 && (
                  <span style={{ marginLeft: '8px', display: 'inline-flex', verticalAlign: 'middle' }}>
                    <Clock size={14} color="#7b8aa8" />
                  </span>
                )}
              </li>
            ))}
          </ol>
        </div>

        <div style={{ marginTop: '14px', color: '#64748b', fontSize: '12px' }}>
          Centre Tutor and Module Leader open separate form headings with the same data fields.
        </div>
      </div>
    </DashboardLayout>
  );
}
