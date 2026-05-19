import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import axios from 'axios';
import { ClipboardCheck, Clock, CheckCircle, XCircle, LogOut } from 'lucide-react';
import DashboardLayout from '../components/DashboardLayout';
import StatCard from '../components/StatCard';
import ApplicationDetailsModal from '../components/ApplicationDetailsModal';
import { API_BASE_URL } from '../utils/api';

export default function CentreDashboard() {
  const [searchParams, setSearchParams] = useSearchParams();
  const statusFilter = searchParams.get('status') || 'Pending';
  
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedApp, setSelectedApp] = useState(null);
  const [currentUser, setCurrentUser] = useState(null);
  
  const navigate = useNavigate();

  useEffect(() => {
    const userJson = localStorage.getItem('user');
    if (userJson) {
      const user = JSON.parse(userJson);
      if (user.role === 'Centre') {
        setCurrentUser(user);
        fetchApplications();
        
        const interval = setInterval(() => {
          fetchApplications();
        }, 30000);
        return () => clearInterval(interval);
      } else {
        navigate('/login');
      }
    } else {
      navigate('/login');
    }
  }, []);

  const fetchApplications = async () => {
    try {
      setLoading(true);
      const res = await axios.get(`${API_BASE_URL}/applications`);
      // For Centre role, filter to show only Centre Tutor applications
      const centreApps = res.data.filter(app => app.applicationType === 'Centre Tutor');
      setApplications(centreApps);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.clear();
    navigate('/login');
  };

  const stats = {
    total: applications.length,
    pending: applications.filter(a => ['New', 'Forwarded'].includes(a.status || 'New')).length,
    approved: applications.filter(a => a.status === 'Approved').length,
    rejected: applications.filter(a => a.status === 'Rejected').length
  };

  const filteredApplications = applications.filter(app => {
    if (statusFilter === 'Pending') return ['New', 'Forwarded'].includes(app.status || 'New');
    return app.status === statusFilter;
  });

  const StatusCard = ({ title, count, active, onClick, color, icon: Icon }) => (
    <button 
      onClick={onClick}
      style={{
        flex: 1,
        backgroundColor: '#fff',
        padding: '24px',
        borderRadius: '16px',
        border: `2px solid ${active ? color : '#f1f5f9'}`,
        textAlign: 'left',
        cursor: 'pointer',
        transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
        boxShadow: active ? `0 10px 15px -3px ${color}22` : '0 4px 6px -1px rgba(0,0,0,0.05)',
        display: 'flex',
        alignItems: 'center',
        gap: '20px',
        position: 'relative',
        overflow: 'hidden'
      }}
    >
      <div style={{ backgroundColor: `${color}11`, padding: '12px', borderRadius: '12px', color: color }}>
        <Icon size={24} />
      </div>
      <div>
        <div style={{ fontSize: '13px', fontWeight: 600, color: '#64748b', textTransform: 'uppercase', marginBottom: '4px' }}>{title}</div>
        <div style={{ fontSize: '28px', fontWeight: 800, color: '#1e293b', lineHeight: 1 }}>{count}</div>
      </div>
      {active && (
        <div style={{ position: 'absolute', top: 0, right: 0, width: '4px', height: '100%', backgroundColor: color }} />
      )}
    </button>
  );

  const headerRight = (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '2px' }}>
      <span style={{ color: '#1e293b', fontSize: '14px', fontWeight: 600 }}>{currentUser?.name}</span>
      <button 
        onClick={handleLogout}
        style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer', fontSize: '12px', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '4px', padding: 0 }}
      >
        <LogOut size={12} /> Sign Out
      </button>
    </div>
  );

  return (
    <DashboardLayout title="Centre Tutor Dashboard" headerRight={headerRight}>
      <div style={{ display: 'flex', gap: '20px', marginBottom: '32px', flexWrap: 'wrap' }}>
        <StatCard title="Total Applications" count={stats.total} bgColor="#f8fafc" />
      </div>

      <div style={{ display: 'flex', gap: '24px', flexWrap: 'wrap', marginBottom: '40px' }}>
        <StatusCard 
          title="Pending Applications" 
          count={stats.pending} 
          active={statusFilter === 'Pending'} 
          onClick={() => setSearchParams({ status: 'Pending' })}
          color="#f59e0b"
          icon={Clock}
        />
        <StatusCard 
          title="Approved" 
          count={stats.approved} 
          active={statusFilter === 'Approved'} 
          onClick={() => setSearchParams({ status: 'Approved' })}
          color="#10b981"
          icon={CheckCircle}
        />
        <StatusCard 
          title="Rejected" 
          count={stats.rejected} 
          active={statusFilter === 'Rejected'} 
          onClick={() => setSearchParams({ status: 'Rejected' })}
          color="#ef4444"
          icon={XCircle}
        />
      </div>

      <div style={{ backgroundColor: '#fff', borderRadius: '12px', boxShadow: '0 4px 12px rgba(0,0,0,0.05)', border: '1px solid #f0f0f0', overflow: 'hidden' }}>
        <div style={{ padding: '24px 32px', borderBottom: '1px solid #f0f0f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
           <h3 style={{ margin: 0, fontSize: '18px', fontWeight: 600, color: '#1a1f36' }}>{statusFilter} Applications</h3>
        </div>

        {loading ? (
          <div style={{ padding: '40px', textAlign: 'center', color: '#64748b' }}>Loading applications...</div>
        ) : filteredApplications.length === 0 ? (
          <div style={{ padding: '60px', textAlign: 'center', color: '#64748b' }}>
            <ClipboardCheck size={48} style={{ opacity: 0.2, marginBottom: '16px' }} />
            <p>No applications found in <strong>{statusFilter}</strong> status.</p>
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
              <thead style={{ backgroundColor: '#f8fafc', borderBottom: '1px solid #f0f0f0' }}>
                <tr>
                  <th style={{ padding: '16px 32px', fontSize: '12px', fontWeight: 600, color: '#64748b', textTransform: 'uppercase' }}>Applicant</th>
                  <th style={{ padding: '16px 20px', fontSize: '12px', fontWeight: 600, color: '#64748b', textTransform: 'uppercase' }}>Target Centre</th>
                  <th style={{ padding: '16px 20px', fontSize: '12px', fontWeight: 600, color: '#64748b', textTransform: 'uppercase' }}>Submission Date</th>
                  <th style={{ padding: '16px 32px', textAlign: 'right' }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredApplications.map((app) => (
                  <tr key={app._id} style={{ borderBottom: '1px solid #f0f0f0' }}>
                    <td style={{ padding: '20px 32px' }}>
                       <div style={{ fontSize: '14px', fontWeight: 600, color: '#4f46e5' }}>{app.fullName}</div>
                       <div style={{ fontSize: '12px', color: '#64748b' }}>{app.workEmail}</div>
                    </td>
                    <td style={{ padding: '20px 20px', fontSize: '14px', color: '#4b5563' }}>{app.approvedCentre}</td>
                    <td style={{ padding: '20px 20px', fontSize: '14px', color: '#4b5563' }}>{new Date(app.submissionDate).toLocaleDateString()}</td>
                    <td style={{ padding: '20px 32px', textAlign: 'right' }}>
                       <button 
                         onClick={() => setSelectedApp(app)}
                         style={{ backgroundColor: '#64748b', color: '#fff', border: 'none', padding: '10px 20px', borderRadius: '8px', fontSize: '13px', fontWeight: 600, cursor: 'pointer' }}
                       >
                         View Details
                       </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {selectedApp && (
        <ApplicationDetailsModal 
          app={selectedApp} 
          onClose={() => setSelectedApp(null)}
        />
      )}
    </DashboardLayout>
  );
}
