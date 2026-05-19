import React from 'react';
import { useNavigate } from 'react-router-dom';
import { FileText, ChevronLeft, ArrowRight, BookOpen } from 'lucide-react';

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
    <div style={{ minHeight: '100vh', backgroundColor: '#f8fafc', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '80px 16px 40px', fontFamily: '"Google Sans", Roboto, Arial, sans-serif' }}>

      <button
        onClick={() => navigate('/')}
        style={{
          position: 'fixed', top: '16px', left: '16px',
          display: 'flex', alignItems: 'center', gap: '6px',
          color: '#64748b', border: '1px solid #e2e8f0', background: '#fff',
          cursor: 'pointer', fontSize: '13px', padding: '8px 14px', borderRadius: '8px'
        }}
      >
        <ChevronLeft size={16} /> Back
      </button>

      <div style={{ textAlign: 'center', marginBottom: '36px', padding: '0 8px' }}>
        <h2 style={{ fontSize: 'clamp(20px, 5vw, 30px)', fontWeight: 700, color: '#1e293b', marginBottom: '10px' }}>Select Application Category</h2>
        <p style={{ color: '#64748b', fontSize: 'clamp(13px, 3vw, 16px)' }}>Choose the appointment type you wish to apply for.</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '20px', width: '100%', maxWidth: '760px' }}>
        {options.map((opt) => (
          <div
            key={opt.title}
            onClick={() => navigate(opt.path)}
            style={{
              backgroundColor: '#fff', border: '1px solid #e2e8f0', borderRadius: '16px',
              padding: '28px 24px', textAlign: 'center', cursor: 'pointer',
              transition: 'all 0.3s ease', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)'
            }}
            onMouseEnter={(e) => { e.currentTarget.style.transform = 'translateY(-4px)'; e.currentTarget.style.borderColor = opt.color; }}
            onMouseLeave={(e) => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.borderColor = '#e2e8f0'; }}
          >
            <div style={{ width: '48px', height: '48px', borderRadius: '12px', backgroundColor: `${opt.color}15`, display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px', color: opt.color }}>
              <opt.icon size={24} />
            </div>
            <h3 style={{ fontSize: '18px', fontWeight: 700, color: '#1e293b', marginBottom: '10px' }}>{opt.title}</h3>
            <p style={{ fontSize: '13px', color: '#64748b', marginBottom: '20px', lineHeight: 1.5 }}>{opt.description}</p>
            <div style={{ color: opt.color, fontSize: '14px', fontWeight: 600, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}>
              Fill Form <ArrowRight size={15} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
