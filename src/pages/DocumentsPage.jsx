import React from 'react';
import DashboardLayout from '../components/DashboardLayout';

export default function DocumentsPage() {
  const processItems = [
    { label: 'Learning Centre submits signed application form', status: 'Completed', tone: '#16a34a' },
    { label: 'Admin Team verifies documents', status: 'In Review', tone: '#ea580c' },
    { label: 'Forward to Programme Leaders (if approved)', status: 'Pending', tone: '#2563eb' },
    { label: 'Programme Leaders review and approve', status: 'Pending', tone: '#7c3aed' },
    { label: 'Distribute 3 approved PDF copies', status: 'Pending', tone: '#1d4ed8' }
  ];

  const finalCopies = [
    { title: 'To Tutor', file: 'Approved-Form-Tutor.pdf' },
    { title: 'To Learning Centre', file: 'Approved-Form-Learning-Centre.pdf' },
    { title: 'To Admin Team', file: 'Approved-Form-Admin-Team.pdf' }
  ];

  return (
    <DashboardLayout title="Documents">
      <div style={{ display: 'grid', gap: '18px' }}>
        <div
          style={{
            backgroundColor: '#ffffff',
            borderRadius: '12px',
            border: '1px solid #e6edf5',
            padding: '24px'
          }}
        >
          <h3 style={{ margin: 0, fontSize: '20px', color: '#1e293b' }}>Flowchart Based Document Tracking</h3>
          <p style={{ margin: '8px 0 0 0', color: '#64748b', fontSize: '14px' }}>
            This section follows the process: submission, verification, approval and final PDF distribution.
          </p>
        </div>

        <div
          style={{
            backgroundColor: '#ffffff',
            borderRadius: '12px',
            border: '1px solid #e6edf5',
            padding: '20px'
          }}
        >
          <h4 style={{ margin: '0 0 14px 0', fontSize: '16px', color: '#334155' }}>Process Steps</h4>
          <div style={{ display: 'grid', gap: '10px' }}>
            {processItems.map((item, index) => (
              <div
                key={item.label}
                style={{
                  border: '1px solid #e2e8f0',
                  borderRadius: '10px',
                  padding: '12px 14px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '12px'
                }}
              >
                <div style={{ color: '#334155', fontSize: '14px', fontWeight: 500 }}>
                  {index + 1}. {item.label}
                </div>
                <span
                  style={{
                    backgroundColor: `${item.tone}1A`,
                    color: item.tone,
                    borderRadius: '999px',
                    padding: '5px 10px',
                    fontSize: '12px',
                    fontWeight: 700,
                    whiteSpace: 'nowrap'
                  }}
                >
                  {item.status}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div
          style={{
            backgroundColor: '#ffffff',
            borderRadius: '12px',
            border: '1px solid #e6edf5',
            padding: '20px'
          }}
        >
          <h4 style={{ margin: '0 0 14px 0', fontSize: '16px', color: '#334155' }}>Final Approved PDF Copies</h4>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '12px' }}>
            {finalCopies.map((copy) => (
              <div
                key={copy.title}
                style={{
                  border: '1px solid #e2e8f0',
                  borderRadius: '10px',
                  padding: '14px',
                  backgroundColor: '#f8fafc'
                }}
              >
                <div style={{ color: '#1e40af', fontSize: '13px', fontWeight: 700, marginBottom: '4px' }}>PDF COPY</div>
                <div style={{ color: '#0f172a', fontWeight: 600, marginBottom: '4px' }}>{copy.title}</div>
                <div style={{ color: '#64748b', fontSize: '13px' }}>{copy.file}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
