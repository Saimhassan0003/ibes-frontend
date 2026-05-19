import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import axios from 'axios';
import { CheckCircle, XCircle, FileDown, Loader2, ClipboardCheck, Users, Clock, Award, Bell, LogOut } from 'lucide-react';
import { jsPDF } from 'jspdf';
import html2canvas from 'html2canvas';
import DashboardLayout from '../components/DashboardLayout';
import StatCard from '../components/StatCard';
import ApplicationDetailsModal from '../components/ApplicationDetailsModal';
import EditApplicationModal from '../components/EditApplicationModal';
import { logout } from '../utils/auth';
import { API_BASE_URL } from '../utils/api';

export default function LeaderDashboard() {
  const { category: urlCategory } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const currentCategory = urlCategory || 'Dashboard';
  const statusFilter = searchParams.get('status') || 'Pending';
  
  const [applications, setApplications] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [showNotifications, setShowNotifications] = useState(false);
  const [loading, setLoading] = useState(true);
  const [selectedApp, setSelectedApp] = useState(null);
  const [showEditModal, setShowEditModal] = useState(false);
  const [isDistributing, setIsDistributing] = useState(false); 
  const [currentUser, setCurrentUser] = useState(null);
  const pdfRef = useRef();
  const navigate = useNavigate();

  useEffect(() => {
    const userJson = localStorage.getItem('user');
    if (userJson) {
      const user = JSON.parse(userJson);
      console.log(`[Frontend-Dashboard] User from localStorage:`, user);
      if (user.role === 'Leader') {
        setCurrentUser(user);
        console.log(`[Frontend-Dashboard] Fetching applications for leader ID: ${user.id}`);
        fetchApplications(user.id);
        
        // Auto-refresh every 10 seconds for a more real-time feel
        const interval = setInterval(() => {
          fetchApplications(user.id);
        }, 10000);
        
        return () => clearInterval(interval);
      } else {
        navigate('/login');
      }
    } else {
      navigate('/login');
    }
  }, []);

  useEffect(() => {
    // Handle category changes from URL
    if (urlCategory && urlCategory !== currentCategory) {
      // Category is being changed via URL parameter, component will re-render
    }
  }, [urlCategory]);

  const fetchApplications = async (leaderId) => {
    try {
      setLoading(true);
      const res = await axios.get(`${API_BASE_URL}/applications/my-tasks/${leaderId}`);
      setApplications(res.data);
      
      const notifRes = await axios.get(`${API_BASE_URL}/users/${leaderId}/notifications`);
      setNotifications(notifRes.data);
    } catch (error) {
      console.error('Error fetching applications:', error);
    } finally {
      setLoading(false);
    }
  };

  const markNotificationAsRead = async (notifId) => {
    try {
      await axios.patch(`${API_BASE_URL}/users/${currentUser.id}/notifications/${notifId}/read`);
      setNotifications(prev => prev.map(n => n._id === notifId ? { ...n, read: true } : n));
    } catch (error) {
      console.error('Error marking as read:', error);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  const handleUpdateStatus = async (id, status) => {
    if (status === 'Leader Approved') {
      if (!window.confirm(`Are you sure you want to approve this application? Approval emails will be sent to Tutor and Learning Centre.`)) return;
      
      try {
        await axios.patch(`${API_BASE_URL}/applications/${id}/decision`, {
          decision: 'Approved',
          notes: ''
        });
        setSelectedApp(null);
        await fetchApplications(currentUser.id);
        alert('✅ Application Approved! Emails sent to Tutor, Learning Centre, and Admin.');
      } catch (error) {
        console.error('Error updating status:', error);
        alert('❌ Failed to update status');
      }
      
    } else if (status === 'Returned') {
      const reason = prompt("Reason for returning to Admin:");
      if (!reason) return;
      try {
        await axios.patch(`${API_BASE_URL}/applications/${id}/decision`, {
          decision: 'Returned',
          notes: reason
        });
        setSelectedApp(null);
        await fetchApplications(currentUser.id);
        alert('✅ Application returned to Admin');
      } catch (error) {
        console.error('Error returning application:', error);
        alert('❌ Failed to return application');
      }
    } else {
      const reason = prompt("Rejection Reason:");
      if (!reason) return;
      try {
        await axios.patch(`${API_BASE_URL}/applications/${id}/decision`, {
          decision: 'Rejected',
          notes: reason
        });
        alert(`Application marked as Rejected`);
        setSelectedApp(null);
        fetchApplications(currentUser.id);
      } catch (error) {
        console.error('Error updating status:', error);
        alert('Failed to update status');
      }
    }
  };

  const generatePDF = async (app) => {
    const input = pdfRef.current;
    if (!input) return;
    
    input.style.display = 'block';
    const canvas = await html2canvas(input, { scale: 2 });
    const imgData = canvas.toDataURL('image/png');
    const pdf = new jsPDF('p', 'mm', 'a4');
    
    const pdfWidth = pdf.internal.pageSize.getWidth();
    const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
    
    pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
    pdf.save(`Application_Report_${app.fullName.replace(/\s+/g, '_')}.pdf`);
    
    input.style.display = 'none';
  };

  const downloadPDF = async (app) => {
    const input = pdfRef.current;
    if (!input) return;
    
    input.style.display = 'block';
    const canvas = await html2canvas(input, { scale: 2 });
    const imgData = canvas.toDataURL('image/png');
    const pdf = new jsPDF('p', 'mm', 'a4');
    
    const pdfWidth = pdf.internal.pageSize.getWidth();
    const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
    
    pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
    pdf.save(`Application_Report_${app.fullName.replace(/\s+/g, '_')}.pdf`);
    
    input.style.display = 'none';
  };

  // Stats Calculation
  const isOverview = currentCategory === 'Dashboard';
  
  // Overall stats (for all assigned applications)
  // For pending: only show if status is 'Forwarded' and no leaderDecision made yet
  // For approved: show if leaderDecision='Approved' OR status='Approved'
  // For rejected: show if leaderDecision='Rejected' OR status='Rejected'
  const overallStats = {
    total: applications.length,
    pending: applications.filter(a => (a.status === 'Forwarded' || a.status === 'Returned') && !a.leaderDecision).length,
    approved: applications.filter(a => a.leaderDecision === 'Approved' || a.status === 'Approved').length,
    rejected: applications.filter(a => a.leaderDecision === 'Rejected' || a.status === 'Rejected').length
  };

  // Category specific counts
  const centerTutorCount = applications.filter(a => (a.applicationType || 'Centre Tutor') === 'Centre Tutor').length;
  const programLeaderCount = applications.filter(a => a.applicationType === 'Program Leader').length;
  const moduleLeaderCount = applications.filter(a => a.applicationType === 'Module Leader').length;

  // Stats for current category view
  const categoryApps = isOverview 
    ? applications 
    : applications.filter(a => (a.applicationType || 'Centre Tutor') === currentCategory);

  const stats = {
    total: categoryApps.length,
    pending: categoryApps.filter(a => (a.status === 'Forwarded' || a.status === 'Returned') && !a.leaderDecision).length,
    approved: categoryApps.filter(a => a.leaderDecision === 'Approved' || a.status === 'Approved').length,
    rejected: categoryApps.filter(a => a.leaderDecision === 'Rejected' || a.status === 'Rejected').length
  };

  console.log('[Frontend-Stats] Current applications:', {
    total: applications.length,
    stats,
    apps: applications.map(a => ({ fullName: a.fullName, status: a.status, leaderDecision: a.leaderDecision }))
  });

  const unreadCount = notifications.filter(n => !n.read).length;

  const headerRight = (
    <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
      <div style={{ position: 'relative' }}>
        <button 
          onClick={() => setShowNotifications(!showNotifications)}
          style={{ background: '#fff', border: '1px solid #e2e8f0', padding: '8px 16px', borderRadius: '8px', cursor: 'pointer', position: 'relative', display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 600, color: '#334155', boxShadow: '0 1px 2px rgba(0,0,0,0.05)' }}
        >
          <Bell size={18} color={unreadCount > 0 ? '#ef4444' : '#64748b'} />
          Notifications
          {unreadCount > 0 && (
            <span style={{ backgroundColor: '#ef4444', color: '#fff', fontSize: '11px', fontWeight: 'bold', padding: '2px 8px', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              {unreadCount} New
            </span>
          )}
        </button>
        
        {showNotifications && (
          <div style={{ position: 'absolute', top: '100%', right: '0', marginTop: '12px', width: '380px', backgroundColor: '#fff', borderRadius: '8px', boxShadow: '0 10px 25px rgba(0,0,0,0.1)', border: '1px solid #e2e8f0', zIndex: 50 }}>
            <div style={{ padding: '16px', borderBottom: '1px solid #e2e8f0', fontWeight: 600, color: '#1e293b', backgroundColor: '#f8fafc', borderTopLeftRadius: '8px', borderTopRightRadius: '8px' }}>
              Email & System Notifications
            </div>
            <div style={{ maxHeight: '300px', overflowY: 'auto' }}>
              {notifications.length === 0 ? (
                <div style={{ padding: '20px', textAlign: 'center', color: '#94a3b8', fontSize: '13px' }}>No notifications</div>
              ) : (
                notifications.map(notif => (
                  <div key={notif._id} 
                    onClick={() => { if(!notif.read) markNotificationAsRead(notif._id); }}
                    style={{ padding: '16px', borderBottom: '1px solid #f1f5f9', backgroundColor: notif.read ? '#fff' : '#f0f9ff', cursor: 'pointer', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                    <div style={{ fontSize: '13px', color: '#334155', fontWeight: notif.read ? 400 : 600 }}>{notif.message}</div>
                    <div style={{ fontSize: '11px', color: '#94a3b8' }}>{new Date(notif.createdAt).toLocaleString()}</div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '2px' }}>
        <span style={{ color: '#1e293b', fontSize: '14px', fontWeight: 600 }}>{currentUser?.name}</span>
        <button 
          onClick={handleLogout}
          style={{ 
            background: 'none', 
            border: 'none', 
            color: '#ef4444', 
            cursor: 'pointer', 
            fontSize: '12px', 
            fontWeight: 600, 
            display: 'flex', 
            alignItems: 'center', 
            gap: '4px',
            padding: 0
          }}
        >
          <LogOut size={12} /> Sign Out
        </button>
      </div>
    </div>
  );

  const filteredApplications = categoryApps.filter(app => {
    if (statusFilter === 'Pending') {
      // Pending = Forwarded or Returned status and no leader decision yet
      return (app.status === 'Forwarded' || app.status === 'Returned') && !app.leaderDecision;
    } else if (statusFilter === 'Approved') {
      return app.leaderDecision === 'Approved' || app.status === 'Approved';
    } else if (statusFilter === 'Rejected') {
      return app.leaderDecision === 'Rejected' || app.status === 'Rejected';
    }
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

  return (
    <DashboardLayout title={isOverview ? "Leader Dashboard Overview" : `${currentCategory} Dashboard`} headerRight={headerRight}>
      {/* Overview Breakdown Cards (Only on main Dashboard) */}
      {isOverview && (
        <div style={{ display: 'flex', gap: '20px', marginBottom: '32px', flexWrap: 'wrap' }}>
          <StatCard title="Total Received" count={overallStats.total} bgColor="#f8fafc" />
          <StatCard title="Centre Tutor" count={centerTutorCount} bgColor="#fff" />
          <StatCard title="Module Leader" count={moduleLeaderCount} bgColor="#fff" />
        </div>
      )}

      {/* Stats Section (Status Filters) */}
      <div style={{ display: 'flex', gap: '24px', flexWrap: 'wrap', marginBottom: '40px' }}>
        <StatusCard 
          title={isOverview ? "Total Pending" : "Pending Applications"} 
          count={stats.pending} 
          active={statusFilter === 'Pending'} 
          onClick={() => setSearchParams({ status: 'Pending' })}
          color="#f59e0b"
          icon={Clock}
        />
        <StatusCard 
          title={isOverview ? "Total Approved" : "Approved"} 
          count={stats.approved} 
          active={statusFilter === 'Approved'} 
          onClick={() => setSearchParams({ status: 'Approved' })}
          color="#10b981"
          icon={CheckCircle}
        />
        <StatusCard 
          title={isOverview ? "Total Rejected" : "Rejected"} 
          count={stats.rejected} 
          active={statusFilter === 'Rejected'} 
          onClick={() => setSearchParams({ status: 'Rejected' })}
          color="#ef4444"
          icon={XCircle}
        />
      </div>

      {/* Main Content Area */}
      <div style={{ backgroundColor: '#fff', borderRadius: '12px', boxShadow: '0 4px 12px rgba(0,0,0,0.05)', border: '1px solid #f0f0f0', overflow: 'hidden' }}>
        <div style={{ padding: '24px 32px', borderBottom: '1px solid #f0f0f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
           <h3 style={{ margin: 0, fontSize: '18px', fontWeight: 600, color: '#1a1f36' }}>{statusFilter} Applications</h3>
        </div>

        {loading ? (
          <div style={{ padding: '40px', textAlign: 'center', color: '#64748b' }}>Refreshing records...</div>
        ) : filteredApplications.length === 0 ? (
          <div style={{ padding: '60px', textAlign: 'center', color: '#64748b' }}>
            <ClipboardCheck size={48} style={{ opacity: 0.2, marginBottom: '16px' }} />
            <p>No applications found in <strong>{statusFilter}</strong> status for <strong>{currentCategory}</strong>.</p>
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
              <thead style={{ backgroundColor: '#f8fafc', borderBottom: '1px solid #f0f0f0' }}>
                <tr>
                  <th style={{ padding: '16px 32px', fontSize: '12px', fontWeight: 600, color: '#64748b', textTransform: 'uppercase' }}>Applicant</th>
                  {isOverview && <th style={{ padding: '16px 20px', fontSize: '12px', fontWeight: 600, color: '#64748b', textTransform: 'uppercase' }}>Type</th>}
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
                    {isOverview && (
                      <td style={{ padding: '20px 20px' }}>
                         <span style={{ fontSize: '11px', backgroundColor: app.applicationType === 'Centre Tutor' ? '#dcfce7' : '#fef3c7', color: app.applicationType === 'Centre Tutor' ? '#166534' : '#92400e', padding: '2px 8px', borderRadius: '12px', fontWeight: 700 }}>
                           {app.applicationType || 'Centre Tutor'}
                         </span>
                      </td>
                    )}
                    <td style={{ padding: '20px 20px', fontSize: '14px', color: '#4b5563' }}>{app.approvedCentre}</td>
                    <td style={{ padding: '20px 20px', fontSize: '14px', color: '#4b5563' }}>{new Date(app.submissionDate).toLocaleDateString()}</td>
                    <td style={{ padding: '20px 32px', textAlign: 'right' }}>
                       <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
                          {(statusFilter === 'Approved' || statusFilter === 'Rejected') && (
                            <>
                              <button 
                                onClick={() => downloadPDF(app)}
                                style={{ backgroundColor: '#10b981', color: '#fff', border: 'none', padding: '10px 20px', borderRadius: '8px', fontSize: '13px', fontWeight: 600, cursor: 'pointer', boxShadow: '0 4px 6px -1px rgba(16, 185, 129, 0.4)', display: 'flex', alignItems: 'center', gap: '6px' }}
                              >
                                <FileDown size={14} /> Download PDF
                              </button>
                              <button 
                                onClick={() => { setSelectedApp(app); setShowEditModal(true); }}
                                style={{ backgroundColor: '#fff', color: '#4f46e5', border: '1px solid #4f46e5', padding: '10px 20px', borderRadius: '8px', fontSize: '13px', fontWeight: 600, cursor: 'pointer' }}
                              >
                                Edit
                              </button>
                            </>
                          )}
                          <button 
                            onClick={() => setSelectedApp(app)}
                            style={{ backgroundColor: statusFilter === 'Pending' ? '#4f46e5' : '#64748b', color: '#fff', border: 'none', padding: '10px 20px', borderRadius: '8px', fontSize: '13px', fontWeight: 600, cursor: 'pointer', boxShadow: statusFilter === 'Pending' ? '0 4px 6px -1px rgba(79, 70, 229, 0.4)' : 'none' }}
                          >
                            {statusFilter === 'Pending' ? 'Review For Approval' : 'View Details'}
                          </button>
                        </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Hidden PDF Template */}
      <div ref={pdfRef} style={{ display: 'none', position: 'absolute', top: '-10000px', width: '800px', padding: '60px', backgroundColor: '#fff', color: '#000', fontFamily: 'Arial, sans-serif' }}>
          <div style={{ textAlign: 'center', marginBottom: '40px', borderBottom: '4px solid #1e293b', paddingBottom: '24px' }}>
             <h1 style={{ fontSize: '32px', fontWeight: 800, margin: '0 0 8px 0' }}>IBES</h1>
             <p style={{ fontSize: '14px', margin: 0 }}>Institut Britany d'Enseignement Superieur</p>
          </div>
          
          <h1 style={{ fontSize: '24px', fontWeight: 700, marginBottom: '32px', textAlign: 'center' }}>Official Appointment Form (Approved)</h1>
          
          {selectedApp && (
            <div style={{ display: 'grid', gap: '20px' }}>
              <div style={{ padding: '16px', backgroundColor: '#f1f5f9', borderLeft: '5px solid #1e293b' }}>
                 <strong>Official Decision:</strong> <span style={{ color: 'green', fontWeight: 'bold' }}>APPROVED</span>
                 <br />
                 <strong>Approval Date:</strong> {new Date().toLocaleDateString()}
              </div>
              <p><strong>Candidate:</strong> {selectedApp.fullName}</p>
              <p><strong>Proposed Centre:</strong> {selectedApp.approvedCentre}</p>
              <p><strong>Programme(s):</strong> {selectedApp.ibesProgrammes}</p>
              <p><strong>Modules(s):</strong> {selectedApp.ibesModules}</p>
              <p><strong>Contact:</strong> {selectedApp.workEmail} | {selectedApp.contactNumber}</p>
              
              <div style={{ marginTop: '80px', display: 'flex', justifyContent: 'space-between' }}>
                 <div style={{ textAlign: 'center' }}>
                    <div style={{ borderTop: '1px solid #000', width: '200px', paddingTop: '8px' }}>Admin Team (Verified)</div>
                 </div>
                 <div style={{ textAlign: 'center' }}>
                    <div style={{ borderTop: '1px solid #000', width: '200px', paddingTop: '8px' }}>Programme Leader (Approved)</div>
                 </div>
              </div>
            </div>
          )}
      </div>

      {/* Distribution Overlay */}
      {/* Review Modal */}
      {selectedApp && !showEditModal && (
        <ApplicationDetailsModal 
          app={selectedApp} 
          onClose={() => setSelectedApp(null)}
          headerChildren={
            <div style={{ display: 'flex', gap: '16px', marginTop: '24px', padding: '24px', backgroundColor: '#ecfdf5', borderRadius: '12px', border: '1px solid #d1fae5', alignItems: 'center' }}>
              <div style={{ backgroundColor: '#10b981', padding: '10px', borderRadius: '10px', color: '#fff' }}>
                 <Award size={24} />
              </div>
              <div>
                 <p style={{ margin: 0, fontWeight: 700, color: '#065f46' }}>Admin Pre-requisite Check Success</p>
                 <p style={{ margin: 0, fontSize: '14px', color: '#047857' }}>All professional certificates and teaching evidence have been verified as authentic by the Admin Team.</p>
              </div>
            </div>
          }
          actions={
            <>
              {(!selectedApp.leaderDecision || selectedApp.status === 'Forwarded' || selectedApp.status === 'Returned') && (
                <>
                  <button 
                    onClick={() => handleUpdateStatus(selectedApp._id, 'Rejected')}
                    style={{ backgroundColor: '#fff', color: '#e11d48', border: '1px solid #fda4af', padding: '10px 24px', borderRadius: '8px', cursor: 'pointer', fontWeight: 600, fontSize: '14px' }}
                  >
                    Reject
                  </button>
                  <button 
                    onClick={() => handleUpdateStatus(selectedApp._id, 'Returned')}
                    style={{ backgroundColor: '#fff', color: '#d97706', border: '1px solid #fcd34d', padding: '10px 24px', borderRadius: '8px', cursor: 'pointer', fontWeight: 600, fontSize: '14px' }}
                  >
                    Return to Admin
                  </button>
                  <button 
                    onClick={() => handleUpdateStatus(selectedApp._id, 'Leader Approved')}
                    style={{ display: 'flex', alignItems: 'center', gap: '8px', backgroundColor: '#4f46e5', color: '#fff', border: 'none', padding: '10px 24px', borderRadius: '8px', cursor: 'pointer', fontWeight: 600, fontSize: '14px', boxShadow: '0 4px 6px -1px rgba(79, 70, 229, 0.4)' }}
                  >
                    <FileDown size={18} /> Finalize & Approve
                  </button>
                </>
              )}
              {(selectedApp.leaderDecision === 'Approved' || selectedApp.leaderDecision === 'Rejected') && (
                <>
                  <button 
                    onClick={() => downloadPDF(selectedApp)}
                    style={{ display: 'flex', alignItems: 'center', gap: '8px', backgroundColor: '#10b981', color: '#fff', border: 'none', padding: '10px 24px', borderRadius: '8px', cursor: 'pointer', fontWeight: 600, fontSize: '14px' }}
                  >
                    <FileDown size={18} /> Download PDF
                  </button>
                  <button 
                    onClick={() => setShowEditModal(true)}
                    style={{ backgroundColor: '#fff', color: '#4f46e5', border: '1px solid #4f46e5', padding: '10px 24px', borderRadius: '8px', cursor: 'pointer', fontWeight: 600, fontSize: '14px' }}
                  >
                    Edit Details
                  </button>
                </>
              )}
            </>
          }
        />
      )}

      {showEditModal && selectedApp && (
        <EditApplicationModal 
          app={selectedApp} 
          onClose={() => { setShowEditModal(false); setSelectedApp(null); }}
          onSave={() => { 
            setShowEditModal(false); 
            setSelectedApp(null); 
            fetchApplications(currentUser.id);
            alert('Application updated successfully!');
          }} 
        />
      )}
    </DashboardLayout>
  );
}
