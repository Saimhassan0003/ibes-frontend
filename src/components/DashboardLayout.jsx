import React from 'react';
import { Home, ClipboardCheck, UserCheck, FileText, Settings, User, ChevronRight, LogOut, BookOpen, UserPlus, Calendar } from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { logout } from '../utils/auth';

const NavItem = ({ icon: Icon, label, path, active }) => (
  <Link to={path} style={{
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
  }}
  onMouseEnter={(e) => { if(!active) e.target.style.backgroundColor = 'rgba(255, 255, 255, 0.05)'; }}
  onMouseLeave={(e) => { if(!active) e.target.style.backgroundColor = 'transparent'; }}
  >
    <Icon size={18} />
    <span style={{ flex: 1 }}>{label}</span>
    {active && <ChevronRight size={14} />}
  </Link>
);

const DashboardLayout = ({ children, title = "Dashboard", headerRight }) => {
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  // Get user from localStorage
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

  return (
    <div style={{ display: 'flex', minHeight: '100vh', backgroundColor: '#f8fafc', fontFamily: '"Google Sans", Roboto, Arial, sans-serif' }}>
      
      {/* Sidebar */}
      <aside style={{ width: '280px', backgroundColor: '#1e293b', color: '#fff', display: 'flex', flexDirection: 'column', position: 'fixed', height: '100vh', left: 0, top: 0, zIndex: 100 }}>
        <div style={{ padding: '40px 24px', borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', alignItems: 'flex-start' }}>
            <img src="/assets/images/logo.png" alt="IBES Logo" style={{ height: '50px', objectFit: 'contain', backgroundColor: '#fff', padding: '4px', borderRadius: '4px' }} />
            <div style={{ fontSize: '13px', color: '#94a3b8', lineHeight: '1.4', fontWeight: 400 }}>
              Institut Britany d'Enseignement <br/> Superieur (IBES)
            </div>
          </div>
        </div>

        <nav style={{ padding: '24px 0', flex: 1, overflowY: 'auto' }}>
          {navItems.map((item) => (
            <NavItem 
              key={item.label} 
              icon={item.icon} 
              label={item.label} 
              path={item.path} 
              active={location.pathname === item.path || (location.pathname === '/admin' && item.path === '/admin')} 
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
              transition: 'all 0.2s ease',
              marginTop: 'auto'
            }}
            onMouseEnter={(e) => e.target.style.backgroundColor = 'rgba(239, 68, 68, 0.1)'}
            onMouseLeave={(e) => e.target.style.backgroundColor = 'transparent'}
          >
            <LogOut size={18} />
            <span>Sign Out</span>
          </button>
        </nav>

        <div style={{ padding: '24px', backgroundColor: 'rgba(0,0,0,0.1)' }}>
           <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <div style={{ width: '40px', height: '40px', borderRadius: '50%', backgroundColor: user.role === 'Admin' ? '#3b82f6' : '#8b5cf6', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: 600 }}>
                {user.name?.charAt(0) || 'U'}
              </div>
              <div>
                 <div style={{ fontSize: '14px', fontWeight: 600 }}>{user.name || 'User'}</div>
                 <div style={{ fontSize: '12px', color: '#94a3b8' }}>{user.email || 'user@ibes.edu'}</div>
              </div>
           </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main style={{ flex: 1, marginLeft: '280px', display: 'flex', flexDirection: 'column' }}>
        
        {/* Header Ribbon (Matches light blue row in screenshot) */}
        <header style={{ backgroundColor: '#fff', padding: '24px 40px', borderBottom: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
             <h2 style={{ margin: 0, fontSize: '24px', fontWeight: 500, color: '#1a1f36' }}>{title}</h2>
          </div>
          <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
             {headerRight || <span style={{ color: '#64748b', fontSize: '14px' }}>Welcome back, {user.name?.split(' ')[0] || 'Team'}</span>}
          </div>
        </header>

        <div style={{ padding: '40px', flex: 1 }}>
          {children}
        </div>
      </main>
    </div>
  );
};

export default DashboardLayout;
