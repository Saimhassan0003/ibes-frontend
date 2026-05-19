import React, { useState } from 'react';
import { Home, ClipboardCheck, UserCheck, FileText, Settings, User, ChevronRight, LogOut, BookOpen, UserPlus, Calendar, Menu, X } from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { logout } from '../utils/auth';

const NavItem = ({ icon: Icon, label, path, active, onClick }) => (
  <Link to={path} onClick={onClick} style={{
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    padding: '12px 24px',
    textDecoration: 'none',
    color: active ? '#fff' : '#c9d1d9',
    backgroundColor: active ? 'rgba(255, 255, 255, 0.1)' : 'transparent',
    fontSize: '15px',
    fontWeight: active ? 600 : 400,
    transition: 'all 0.2s ease',
    borderLeft: active ? '4px solid #fff' : '4px solid transparent'
  }}>
    <Icon size={18} />
    <span style={{ flex: 1 }}>{label}</span>
    {active && <ChevronRight size={14} />}
  </Link>
);

const DashboardLayout = ({ children, title = "Dashboard", headerRight }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  const userJson = localStorage.getItem('user');
  const user = userJson ? JSON.parse(userJson) : { role: 'Guest', name: 'Guest', email: 'guest@ibes.edu' };

  const navItems = [
    { icon: Home, label: 'Dashboard', path: user.role === 'Admin' ? '/admin' : (user.role === 'Centre' ? '/centre' : '/leader') },
    { icon: UserCheck, label: 'Center Tutor', path: user.role === 'Admin' ? '/admin/Centre Tutor' : '/leader/Centre Tutor', roles: ['Admin', 'Leader'] },
    { icon: UserCheck, label: 'Module Leader', path: user.role === 'Admin' ? '/admin/Module Leader' : '/leader/Module Leader', roles: ['Admin', 'Leader'] },
    { icon: FileText, label: 'Documents', path: '/documents', roles: ['Admin'] },
    { icon: BookOpen, label: 'Programs & Modules', path: '/admin/programs-modules', roles: ['Admin'] },
    { icon: Calendar, label: 'Intakes', path: '/admin/intakes', roles: ['Admin'] },
    { icon: UserPlus, label: 'Register Leader', path: '/admin/register-leader', roles: ['Admin'] },
  ].filter(item => !item.roles || item.roles.includes(user.role));

  const sidebarContent = (
    <aside style={{
      width: '280px',
      backgroundColor: '#1e293b',
      color: '#fff',
      display: 'flex',
      flexDirection: 'column',
      height: '100%',
    }}>
      {/* Logo */}
      <div style={{ padding: '28px 24px 20px', borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <img src="/assets/images/logo.png" alt="IBES Logo" style={{ height: '44px', objectFit: 'contain', backgroundColor: '#fff', padding: '4px', borderRadius: '4px' }} />
            <div style={{ fontSize: '11px', color: '#94a3b8', lineHeight: '1.4' }}>
              Institut Britany d'Enseignement<br />Superieur (IBES)
            </div>
          </div>
          {/* Close button on mobile */}
          <button
            onClick={() => setSidebarOpen(false)}
            style={{ background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer', display: 'none' }}
            className="sidebar-close-btn"
          >
            <X size={20} />
          </button>
        </div>
      </div>

      {/* Nav Links */}
      <nav style={{ padding: '20px 0', flex: 1, overflowY: 'auto' }}>
        {navItems.map((item) => (
          <NavItem
            key={item.label}
            icon={item.icon}
            label={item.label}
            path={item.path}
            active={location.pathname === item.path || (location.pathname === '/admin' && item.path === '/admin')}
            onClick={() => setSidebarOpen(false)}
          />
        ))}

        <button
          onClick={handleLogout}
          style={{
            width: '100%',
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            padding: '12px 24px',
            border: 'none',
            background: 'transparent',
            color: '#f87171',
            fontSize: '15px',
            fontWeight: 500,
            cursor: 'pointer',
            marginTop: '8px'
          }}
        >
          <LogOut size={18} />
          <span>Sign Out</span>
        </button>
      </nav>

      {/* User Info Footer */}
      <div style={{ padding: '20px 24px', backgroundColor: 'rgba(0,0,0,0.15)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div style={{
            width: '36px', height: '36px', borderRadius: '50%', flexShrink: 0,
            backgroundColor: user.role === 'Admin' ? '#3b82f6' : '#8b5cf6',
            display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: 600, fontSize: '14px'
          }}>
            {user.name?.charAt(0) || 'U'}
          </div>
          <div style={{ minWidth: 0 }}>
            <div style={{ fontSize: '13px', fontWeight: 600, color: '#fff', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{user.name || 'User'}</div>
            <div style={{ fontSize: '11px', color: '#94a3b8', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{user.email || 'user@ibes.edu'}</div>
          </div>
        </div>
      </div>
    </aside>
  );

  return (
    <div style={{ display: 'flex', minHeight: '100vh', backgroundColor: '#f8fafc', fontFamily: '"Google Sans", Roboto, Arial, sans-serif' }}>

      {/* ── DESKTOP Sidebar (fixed, always visible) ── */}
      <div style={{
        display: 'block',
        position: 'fixed',
        left: 0, top: 0,
        width: '280px',
        height: '100vh',
        zIndex: 100,
      }} className="desktop-sidebar">
        {sidebarContent}
      </div>

      {/* ── MOBILE Sidebar (slide-in drawer) ── */}
      {sidebarOpen && (
        <>
          {/* Overlay */}
          <div
            onClick={() => setSidebarOpen(false)}
            style={{
              position: 'fixed', inset: 0,
              backgroundColor: 'rgba(0,0,0,0.5)',
              zIndex: 150,
              display: 'none'
            }}
            className="mobile-overlay"
          />
          {/* Drawer */}
          <div style={{
            position: 'fixed', left: 0, top: 0,
            width: '280px', height: '100vh',
            zIndex: 200,
            display: 'none'
          }} className="mobile-sidebar">
            {sidebarContent}
          </div>
        </>
      )}

      {/* Hamburger Button (mobile only) */}
      <button
        onClick={() => setSidebarOpen(true)}
        style={{
          position: 'fixed',
          top: '14px', left: '14px',
          zIndex: 300,
          background: '#1e293b',
          border: 'none',
          color: '#fff',
          padding: '9px',
          borderRadius: '8px',
          cursor: 'pointer',
          display: 'none',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: '0 2px 8px rgba(0,0,0,0.3)'
        }}
        className="hamburger-btn"
      >
        <Menu size={22} />
      </button>

      {/* ── Main Content ── */}
      <main style={{ flex: 1, marginLeft: '280px', display: 'flex', flexDirection: 'column' }} className="main-content">

        {/* Top Header */}
        <header style={{
          backgroundColor: '#fff',
          padding: '20px 32px',
          borderBottom: '1px solid #e2e8f0',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '12px'
        }} className="dashboard-header">
          <h2 style={{ margin: 0, fontSize: '20px', fontWeight: 500, color: '#1a1f36' }}>{title}</h2>
          <div style={{ display: 'flex', gap: '12px', alignItems: 'center', flexWrap: 'wrap' }}>
            {headerRight || <span style={{ color: '#64748b', fontSize: '14px' }}>Welcome, {user.name?.split(' ')[0] || 'Team'}</span>}
          </div>
        </header>

        <div style={{ padding: '24px 32px', flex: 1 }} className="main-body">
          {children}
        </div>
      </main>

      {/* Responsive styles injected via <style> tag */}
      <style>{`
        @media (max-width: 768px) {
          .desktop-sidebar { display: none !important; }
          .hamburger-btn { display: flex !important; }
          .main-content { margin-left: 0 !important; }
          .main-body { padding: 16px !important; }
          .mobile-overlay { display: block !important; }
          .mobile-sidebar { display: block !important; }
          .dashboard-header { padding: 16px 16px 16px 60px !important; }
        }
        @media (min-width: 769px) {
          .mobile-overlay, .mobile-sidebar, .hamburger-btn { display: none !important; }
        }
      `}</style>
    </div>
  );
};

export default DashboardLayout;
