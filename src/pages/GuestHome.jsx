import React from 'react';
import { useNavigate } from 'react-router-dom';

export default function GuestHome() {
  const navigate = useNavigate();

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', fontFamily: '"Google Sans", Roboto, Arial, sans-serif' }}>

      {/* Navigation Bar */}
      <nav style={{
        position: 'fixed',
        top: 0, left: 0, right: 0,
        padding: '14px 24px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        zIndex: 10,
        backgroundColor: 'white',
        borderBottom: '1px solid rgba(0,0,0,0.08)',
        boxShadow: '0 1px 8px rgba(0,0,0,0.06)'
      }}>
        <img src="/assets/images/logo.png" alt="IBES Logo" style={{ height: '48px', objectFit: 'contain' }} />

        <button
          onClick={() => navigate('/login')}
          style={{
            backgroundColor: '#002677',
            color: '#fff',
            border: 'none',
            padding: '10px 22px',
            borderRadius: '4px',
            fontSize: '13px',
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
        background: `linear-gradient(rgba(0,0,0,0.45), rgba(0,0,0,0.45)), url('/assets/images/hero_bg.png')`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        padding: '120px 24px 60px',
        textAlign: 'center',
        minHeight: '100vh'
      }}>
        <h1 style={{
          maxWidth: '800px',
          fontSize: 'clamp(22px, 5vw, 48px)',
          fontWeight: 600,
          color: '#fff',
          lineHeight: 1.25,
          marginBottom: '40px',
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
            padding: '16px 36px',
            borderRadius: '4px',
            fontSize: '14px',
            fontWeight: 700,
            cursor: 'pointer',
            textTransform: 'uppercase',
            letterSpacing: '1px',
            boxShadow: '0 4px 20px rgba(0,38,119,0.4)',
            width: '100%',
            maxWidth: '320px'
          }}
        >
          Application Form
        </button>
      </div>

      {/* Footer */}
      <footer style={{
        backgroundColor: '#fff',
        padding: '20px 24px',
        fontSize: '12px',
        color: '#718096',
        borderTop: '1px solid #edf2f7',
        textAlign: 'center'
      }}>
        <p>© {new Date().getFullYear()} IBES Portal. All official documents are strictly handled by authorized personnel.</p>
      </footer>
    </div>
  );
}
