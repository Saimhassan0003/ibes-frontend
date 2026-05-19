import React from 'react';

const StatCard = ({ title, count, bgColor = '#fff' }) => {
  return (
    <div style={{
      backgroundColor: bgColor,
      borderRadius: '12px',
      padding: '24px',
      flex: '1',
      minWidth: '200px',
      boxShadow: '0 4px 12px rgba(0,0,0,0.05)',
      display: 'flex',
      flexDirection: 'column',
      gap: '8px',
      border: '1px solid #f0f0f0'
    }}>
      <span style={{ fontSize: '14px', color: '#5f6368', fontWeight: 500 }}>{title}</span>
      <span style={{ fontSize: '32px', fontWeight: 600, color: '#1f1f1f' }}>{count}</span>
    </div>
  );
};

export default StatCard;
