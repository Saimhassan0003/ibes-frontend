import React from 'react';
import { useNavigate } from 'react-router-dom';
import { LogIn, FileText, ArrowRight } from 'lucide-react';

export default function GuestHome() {
  const navigate = useNavigate();

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', fontFamily: '"Google Sans", Roboto, Arial, sans-serif' }}>

      {/* Navigation Bar */}
      <nav style={{
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        padding: '20px 60px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        zIndex: 10,
        backgroundColor: 'white',
        backdropFilter: 'blur(8px)',
        borderBottom: '1px solid rgba(0,0,0,0.05)'
      }}>
        <div style={{ display: 'flex', alignItems: 'center' }}>
          <img src="/assets/images/logo.png" alt="IBES Logo" style={{ height: '60px', objectFit: 'contain' }} />
        </div>

        <button
          onClick={() => navigate('/login')}
          style={{
            backgroundColor: '#002677',
            color: '#fff',
            border: 'none',
            padding: '10px 28px',
            borderRadius: '4px',
            fontSize: '14px',
            fontWeight: 700,
            cursor: 'pointer',
            textTransform: 'uppercase',
            letterSpacing: '0.5px'
          }}
        >
          Login
        </button>
      </nav>

      {/* Hero Section */}
      <div style={{
        flex: 1,
        position: 'relative',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        background: `linear-gradient(rgba(0,0,0,0.4), rgba(0,0,0,0.4)), url('/assets/images/hero_bg.png')`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        padding: '100px 20px',
        textAlign: 'center'
      }}>
        <h1 style={{
          maxWidth: '900px',
          fontSize: '48px',
          fontWeight: 600,
          color: '#fff',
          lineHeight: 1.2,
          marginBottom: '60px',
          textShadow: '0 2px 10px rgba(0,0,0,0.3)'
        }}>
          Developing people with <span style={{ color: '#fbbf24' }}>skills</span> and <span style={{ color: '#fbbf24' }}>knowledge</span> that equip them for current and future employment
        </h1>

        <button
          onClick={() => navigate('/select-form')}
          style={{
            backgroundColor: '#002677',
            color: '#fff',
            border: 'none',
            padding: '18px 48px',
            borderRadius: '4px',
            fontSize: '15px',
            fontWeight: 700,
            cursor: 'pointer',
            textTransform: 'uppercase',
            letterSpacing: '1px',
            boxShadow: '0 4px 20px rgba(0,38,119,0.4)',
            transition: 'all 0.2s',
            display: 'flex',
            alignItems: 'center',
            gap: '12px'
          }}
          onMouseEnter={(e) => e.target.style.transform = 'translateY(-2px)'}
          onMouseLeave={(e) => e.target.style.transform = 'translateY(0)'}
        >
          Application Form
        </button>
      </div>

      {/* Footer (Copyright / Info) */}
      <footer style={{ backgroundColor: '#fff', padding: '24px 60px', fontSize: '13px', color: '#718096', borderTop: '1px solid #edf2f7' }}>
        <p>© {new Date().getFullYear()} IBES Portal. All official documents are strictly handled by authorized personnel.</p>
      </footer>
    </div>
  );
}
