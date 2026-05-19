import React from 'react';
import { useNavigate } from 'react-router-dom';
import { UserCheck, FileText, ChevronLeft, ArrowRight, BookOpen } from 'lucide-react';

export default function FormSelection() {
  const navigate = useNavigate();

  const options = [
    {
      title: 'Module Leader',
      description: 'Application for IBES Module Leader position',
      icon: BookOpen,
      color: '#7c3aed',
      path: '/apply/module-leader'
    },
    {
      title: 'Centre Tutor',
      description: 'Application for Approved Centre Tutor / Supervisor',
      icon: FileText,
      color: '#16a34a',
      path: '/apply/centre-tutor'
    }
  ];

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#f8fafc', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '40px 20px', fontFamily: '"Google Sans", Roboto, Arial, sans-serif' }}>
      
      <button 
        onClick={() => navigate('/')}
        style={{
          position: 'absolute',
          top: '40px',
          left: '40px',
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          color: '#64748b',
          border: 'none',
          background: 'none',
          cursor: 'pointer',
          fontSize: '15px'
        }}
      >
        <ChevronLeft size={20} /> Back to Home
      </button>

      <div style={{ textAlign: 'center', marginBottom: '60px' }}>
        <h2 style={{ fontSize: '30px', fontWeight: 700, color: '#1e293b', marginBottom: '16px' }}>Select Application Category</h2>
        <p style={{ color: '#64748b', fontSize: '16px' }}>Choose the appointment type you wish to apply for.</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '24px', width: '100%', maxWidth: '800px' }}>
        {options.map((opt) => (
          <div 
            key={opt.title}
            onClick={() => navigate(opt.path)}
            style={{
              backgroundColor: '#fff',
              border: '1px solid #e2e8f0',
              borderRadius: '16px',
              padding: '32px',
              textAlign: 'center',
              cursor: 'pointer',
              transition: 'all 0.3s ease',
              boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05)'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'translateY(-6px)';
              e.currentTarget.style.boxShadow = '0 20px 25px -5px rgba(0, 0, 0, 0.1)';
              e.currentTarget.style.borderColor = opt.color;
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.boxShadow = '0 4px 6px -1px rgba(0, 0, 0, 0.05)';
              e.currentTarget.style.borderColor = '#e2e8f0';
            }}
          >
            <div style={{ 
              width: '48px', 
              height: '48px', 
              borderRadius: '12px', 
              backgroundColor: `${opt.color}15`, 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'center',
              margin: '0 auto 24px',
              color: opt.color
            }}>
              <opt.icon size={24} />
            </div>
            <h3 style={{ fontSize: '20px', fontWeight: 700, color: '#1e293b', marginBottom: '12px' }}>{opt.title}</h3>
            <p style={{ fontSize: '14px', color: '#64748b', marginBottom: '24px', lineHeight: 1.5 }}>{opt.description}</p>
            <div style={{ color: opt.color, fontSize: '14px', fontWeight: 600, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
              Fill Form <ArrowRight size={16} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
