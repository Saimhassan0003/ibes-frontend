import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { ChevronLeft, FileText, Bell, Clock, CheckCircle, XCircle, LogOut, FileDown } from 'lucide-react';
import { jsPDF } from 'jspdf';
import html2canvas from 'html2canvas';
import { logout } from '../utils/auth';
import { API_BASE_URL } from '../utils/api';
import DashboardLayout from '../components/DashboardLayout';
import ApplicationDetailsModal from '../components/ApplicationDetailsModal';
import EditApplicationModal from '../components/EditApplicationModal';
import ProgramManagement from '../components/ProgramManagement';

export default function AdminDashboard() {
  
  const { category: urlCategory } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const currentCategory = urlCategory || 'Centre Tutor';
  const statusFilter = searchParams.get('status') || 'Pending';
  const viewType = searchParams.get('view') || 'admin'; // 'admin' or 'leader'
  
  const [applications, setApplications] = useState([]);
  const [leaders, setLeaders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedApp, setSelectedApp] = useState(null);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showForwardModal, setShowForwardModal] = useState(false);
  const [selectedLeaderId, setSelectedLeaderId] = useState('');
  const [notifications, setNotifications] = useState([]);
  const [showNotifications, setShowNotifications] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const pdfRef = React.useRef();
  
  const navigate = useNavigate();

  useEffect(() => {
    const userJson = localStorage.getItem('user');
    if (userJson) {
      const user = JSON.parse(userJson);
      setCurrentUser(user);
      fetchApplications();
      fetchLeaders();
      fetchNotifications(user.id);

      // Auto-refresh every 30 seconds
      const interval = setInterval(() => {
        fetchApplications();
        fetchNotifications(user.id);
      }, 30000);

      return () => clearInterval(interval);
    }
  }, []);

  const fetchNotifications = async (adminId) => {
    try {
      const res = await axios.get(`${API_BASE_URL}/users/${adminId}/notifications`);
      setNotifications(res.data);
    } catch (error) {
      console.error('Error fetching notifications:', error);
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

  const fetchLeaders = async () => {
    try {
      const res = await axios.get(`${API_BASE_URL}/users/leaders`);
      setLeaders(res.data);
    } catch (error) {
      console.error('Error fetching leaders:', error);
    }
  };

  const fetchApplications = async () => {
    try {
      setLoading(true);
      const res = await axios.get(`${API_BASE_URL}/applications`);
      setApplications(res.data);
    } catch (error) {
      console.error('Error fetching applications:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleForward = async () => {
    if (!selectedLeaderId) return alert('Please select a leader');
    try {
      await axios.patch(`${API_BASE_URL}/applications/${selectedApp._id}/forward`, {
        leaderId: selectedLeaderId
      });
      alert('Application forwarded successfully!');
      setShowForwardModal(false);
      setSelectedApp(null);
      fetchApplications();
    } catch (error) {
      alert('Forwarding failed');
    }
  };

  const handleUpdateStatus = async (id, status) => {
    try {
      await axios.patch(`${API_BASE_URL}/applications/${id}/status`, {
        status,
        role: 'admin',
        notes: status === 'Rejected' ? prompt("Rejection Reason:") : ''
      });
      alert(`Application marked as ${status}`);
      setSelectedApp(null);
      fetchApplications();
    } catch (error) {
      console.error('Error updating status:', error);
      alert('Failed to update status');
    }
  };

  const handleFinalizeLeaderDecision = async (id, decision) => {
    try {
      await axios.patch(`${API_BASE_URL}/applications/${id}/finalize-leader-decision`, {
        decision
      });
      alert(`✅ Application finalized as ${decision}`);
      setSelectedApp(null);
      fetchApplications();
    } catch (error) {
      console.error('Error finalizing decision:', error);
      alert('❌ Failed to finalize decision');
    }
  };

  const handleGenerateContract = async (appId, appName) => {
    try {
      const res = await axios.post(`${API_BASE_URL}/applications/${appId}/generate-contract`);
      alert(`✅ Contract generated successfully for ${appName}!`);
      // Optionally download the contract
      window.open(`/uploads/${res.data.fileName}`, '_blank');
      fetchApplications();
    } catch (error) {
      console.error('Error generating contract:', error);
      alert('❌ Failed to generate contract. ' + (error.response?.data?.details || error.message));
    }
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


  // Stats for the current category
  const categoryApps = applications.filter(a => (a.applicationType || 'Centre Tutor') === currentCategory);
  
  const stats = {
    total: categoryApps.length,
    pending: categoryApps.filter(a => ['New', 'Forwarded', 'Returned'].includes(a.status || 'New')).length,
    approved: categoryApps.filter(a => a.status === 'Approved').length,
    rejected: categoryApps.filter(a => a.status === 'Rejected').length,
    leaderDecisions: categoryApps.filter(a => a.leaderDecision && a.leaderDecision !== 'Returned').length
  };

  const unreadCount = notifications.filter(n => !n.read).length;

  const headerRight = (
    <div style={{ display: 'flex', alignItems: 'center', gap: '20px', flexWrap: 'wrap', justifyContent: 'flex-end' }}>
      <div style={{ position: 'relative' }}>
        <button 
          onClick={() => setShowNotifications(!showNotifications)}
          style={{ background: '#fff', border: '1px solid #e2e8f0', padding: '8px 16px', borderRadius: '8px', cursor: 'pointer', position: 'relative', display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 600, color: '#334155', boxShadow: '0 1px 2px rgba(0,0,0,0.05)' }}
        >
          <Bell size={18} color={unreadCount > 0 ? '#ef4444' : '#64748b'} />
          Actions
          {unreadCount > 0 && (
            <span style={{ backgroundColor: '#ef4444', color: '#fff', fontSize: '11px', fontWeight: 'bold', padding: '2px 8px', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              {unreadCount} New
            </span>
          )}
        </button>
        
        {showNotifications && (
          <div style={{ position: 'absolute', top: '100%', right: '0', marginTop: '12px', width: '380px', backgroundColor: '#fff', borderRadius: '8px', boxShadow: '0 10px 25px rgba(0,0,0,0.1)', border: '1px solid #e2e8f0', zIndex: 1200 }}>
            <div style={{ padding: '16px', borderBottom: '1px solid #e2e8f0', fontWeight: 600, color: '#1e293b', backgroundColor: '#f8fafc', borderTopLeftRadius: '8px', borderTopRightRadius: '8px' }}>
              Leader Decision Notifications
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
      <span style={{ color: '#64748b', fontSize: '14px' }}>Welcome back, Admin</span>
    </div>
  );

  const filteredApplications = categoryApps.filter(app => {
    if (viewType === 'leader') {
      // Show applications with leader decisions (Approved/Rejected)
      return app.leaderDecision && app.leaderDecision !== 'Returned';
    } else {
      // Show applications by admin status
      if (statusFilter === 'Pending') return ['New', 'Forwarded', 'Returned'].includes(app.status || 'New');
      return app.status === statusFilter;
    }
  });

  const StatusCard = ({ title, count, type, active, onClick, color, icon: Icon }) => (
    <button 
      onClick={onClick}
      style={{
        flex: '1 1 150px',
        minWidth: '150px',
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
    <DashboardLayout title="" headerRight={headerRight}>
      <div style={{ maxWidth: '1100px', margin: '0 auto', fontFamily: 'Inter, sans-serif' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px', flexWrap: 'wrap', gap: '16px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px', flexWrap: 'wrap' }}>
            <button onClick={() => navigate('/')} style={{ background: 'none', border: 'none', display: 'flex', alignItems: 'center', gap: '8px', color: '#64748b', cursor: 'pointer', fontSize: '14px', fontWeight: 500 }}>
               <ChevronLeft size={18} /> Back to Home
            </button>
            <h2 style={{ margin: 0, fontSize: '24px', fontWeight: 700, color: '#1a1f36' }}>Admin Dashboard</h2>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '2px' }}>
            <span style={{ color: '#1e293b', fontSize: '14px', fontWeight: 600 }}>Admin</span>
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

        {/* Status Filtering Cards */}
        <div style={{ display: 'flex', gap: '24px', marginBottom: '40px', flexWrap: 'wrap' }}>
          <StatusCard 
            title="Pending Applications" 
            count={stats.pending} 
            active={statusFilter === 'Pending' && viewType === 'admin'} 
            onClick={() => { setSearchParams({ status: 'Pending', view: 'admin' }); }}
            color="#f59e0b"
            icon={Clock}
          />
          <StatusCard 
            title="Approved" 
            count={stats.approved} 
            active={statusFilter === 'Approved' && viewType === 'admin'} 
            onClick={() => { setSearchParams({ status: 'Approved', view: 'admin' }); }}
            color="#10b981"
            icon={CheckCircle}
          />
          <StatusCard 
            title="Rejected" 
            count={stats.rejected} 
            active={statusFilter === 'Rejected' && viewType === 'admin'} 
            onClick={() => { setSearchParams({ status: 'Rejected', view: 'admin' }); }}
            color="#ef4444"
            icon={XCircle}
          />
          <StatusCard 
            title="Leader Decisions" 
            count={stats.leaderDecisions} 
            active={viewType === 'leader'} 
            onClick={() => { setSearchParams({ view: 'leader' }); }}
            color="#8b5cf6"
            icon={CheckCircle}
          />
        </div>
      
        {window.location.pathname.includes('/admin/programs') ? (
          <ProgramManagement />
        ) : (
          <div style={{ backgroundColor: '#fff', borderRadius: '12px', boxShadow: '0 4px 12px rgba(0,0,0,0.05)', padding: '32px', border: '1px solid #f0f0f0' }}>
        <div style={{ marginBottom: '24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h3 style={{ margin: 0, fontSize: '18px', fontWeight: 700, color: '#1e293b' }}>
            {currentCategory} - {viewType === 'leader' ? 'Leader Decisions' : statusFilter + ' Records'}
          </h3>
          <div style={{ fontSize: '14px', color: '#64748b' }}>Showing {filteredApplications.length} of {stats.total} total</div>
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: '40px', color: '#666' }}>Loading applications...</div>
        ) : filteredApplications.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '60px', color: '#64748b', backgroundColor: '#f9fafb', borderRadius: '12px', border: '1px solid #f1f5f9' }}>
            <FileText size={48} style={{ opacity: 0.2, marginBottom: '16px' }} />
            <p style={{ margin: 0, fontSize: '15px' }}>No applications found in <strong>{statusFilter}</strong> status for <strong>{currentCategory}</strong>.</p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {filteredApplications.map(app => (
              <div key={app._id} style={{ border: '1px solid #eaeaea', borderRadius: '8px', padding: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#fafafa', flexWrap: 'wrap', gap: '16px' }}>
                <div>
                  <div style={{ fontWeight: 600, fontSize: '16px', color: '#1a1f36', marginBottom: '4px' }}>{app.fullName}</div>
                  <div style={{ display: 'flex', gap: '12px', marginBottom: '8px' }}>
                    <span style={{ fontSize: '11px', backgroundColor: app.applicationType === 'Module Leader' ? '#fef3c7' : '#dcfce7', color: app.applicationType === 'Module Leader' ? '#92400e' : '#166534', padding: '2px 8px', borderRadius: '12px', fontWeight: 700 }}>
                      {app.applicationType || 'Centre Tutor'}
                    </span>
                    <div style={{ fontSize: '11px', color: '#64748b', display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                      <span>Submitted: {new Date(app.submissionDate).toLocaleDateString()}</span>
                      {(app.approvedAt || app.rejectedAt || app.returnedAt) && (
                        <>
                          <span style={{ color: '#cbd5e1' }}>|</span>
                          <span style={{ fontWeight: 700, color: app.status === 'Approved' ? '#16a34a' : app.status === 'Rejected' ? '#dc2626' : '#f97316' }}>
                            {app.status} Date: {new Date(app.approvedAt || app.rejectedAt || app.returnedAt).toLocaleDateString()}
                          </span>
                        </>
                      )}
                    </div>
                  </div>
                  <div style={{ fontSize: '13px', color: '#3b82f6', fontWeight: 500 }}>Occupation: {app.occupation || 'N/A'}</div>
                  
                  {app.leaderDecision && app.leaderDecision !== 'Returned' && (
                    <div style={{ marginTop: '12px', padding: '10px', backgroundColor: app.leaderDecision === 'Approved' ? '#f0fdf4' : '#fef2f2', borderRadius: '6px', borderLeft: `4px solid ${app.leaderDecision === 'Approved' ? '#22c55e' : '#ef4444'}` }}>
                      <div style={{ fontSize: '11px', fontWeight: 700, color: app.leaderDecision === 'Approved' ? '#166534' : '#991b1b', textTransform: 'uppercase', marginBottom: '2px' }}>
                        Leader {app.leaderDecision}: {app.assignedLeader?.name || 'Assigned Leader'}
                      </div>
                      {app.leaderNotes && <div style={{ fontSize: '13px', color: '#475569', fontStyle: 'italic' }}>"{app.leaderNotes}"</div>}
                    </div>
                  )}

                  {app.status === 'Returned' && (
                    <div style={{ marginTop: '12px', padding: '10px', backgroundColor: '#fff7ed', borderRadius: '6px', borderLeft: '4px solid #f97316' }}>
                      <div style={{ fontSize: '11px', fontWeight: 700, color: '#9a3412', textTransform: 'uppercase', marginBottom: '2px' }}>
                        Returned by Programme Leader
                      </div>
                      {app.leaderNotes && <div style={{ fontSize: '13px', color: '#475569', fontStyle: 'italic' }}>"{app.leaderNotes}"</div>}
                    </div>
                  )}
                </div>
                <div style={{ display: 'flex', gap: '12px' }}>
                  <button onClick={() => setSelectedApp(app)} style={{ padding: '10px 16px', border: '1px solid #673ab7', backgroundColor: '#fff', color: '#673ab7', borderRadius: '4px', cursor: 'pointer', fontWeight: 500, fontSize: '13px' }}>View Docs</button>
                  {viewType === 'leader' ? (
                    <>
                      {app.leaderDecision === 'Approved' && (
                        <>
                          <button onClick={() => { setSelectedApp(app); setTimeout(() => downloadPDF(app), 100); }} style={{ padding: '10px 16px', border: 'none', backgroundColor: '#10b981', color: '#fff', borderRadius: '4px', cursor: 'pointer', fontWeight: 500, fontSize: '13px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                            <FileDown size={13} /> Download PDF
                          </button>
                          <button onClick={() => handleGenerateContract(app._id, app.fullName)} style={{ padding: '10px 16px', border: 'none', backgroundColor: '#f59e0b', color: '#fff', borderRadius: '4px', cursor: 'pointer', fontWeight: 500, fontSize: '13px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                            📄 Generate Contract
                          </button>
                          <button onClick={() => handleFinalizeLeaderDecision(app._id, 'Approved')} style={{ padding: '10px 16px', border: 'none', backgroundColor: '#059669', color: '#fff', borderRadius: '4px', cursor: 'pointer', fontWeight: 500, fontSize: '13px' }}>Approve & Finalize</button>
                        </>
                      )}
                      {app.leaderDecision === 'Rejected' && (
                        <button onClick={() => handleFinalizeLeaderDecision(app._id, 'Rejected')} style={{ padding: '10px 16px', border: 'none', backgroundColor: '#991b1b', color: '#fff', borderRadius: '4px', cursor: 'pointer', fontWeight: 500, fontSize: '13px' }}>Reject & Finalize</button>
                      )}
                      <button onClick={() => { setSelectedApp(app); setShowForwardModal(true); }} style={{ padding: '10px 16px', border: '1px solid #cbd5e1', backgroundColor: '#fff', color: '#673ab7', borderRadius: '4px', cursor: 'pointer', fontWeight: 500, fontSize: '13px' }}>Reassign</button>
                    </>
                  ) : currentCategory === 'Program Leader' ? (
                    <button onClick={() => { setSelectedApp(app); setTimeout(() => downloadPDF(app), 100); }} style={{ padding: '10px 16px', border: 'none', backgroundColor: '#10b981', color: '#fff', borderRadius: '4px', cursor: 'pointer', fontWeight: 500, fontSize: '13px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <FileDown size={13} /> Download PDF
                    </button>
                  ) : (
                        <>
                          {(app.status === 'Approved' || app.status === 'Rejected' || app.status === 'Returned' || app.leaderDecision === 'Approved' || app.leaderDecision === 'Rejected') && (
                            <>
                              <button onClick={() => { setSelectedApp(app); setTimeout(() => downloadPDF(app), 100); }} style={{ padding: '10px 16px', border: 'none', backgroundColor: '#10b981', color: '#fff', borderRadius: '4px', cursor: 'pointer', fontWeight: 500, fontSize: '13px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                                <FileDown size={13} /> Download PDF
                              </button>
                              {app.status === 'Approved' && !app.contractPDF && (
                                <button onClick={() => handleGenerateContract(app._id, app.fullName)} style={{ padding: '10px 16px', border: 'none', backgroundColor: '#f59e0b', color: '#fff', borderRadius: '4px', cursor: 'pointer', fontWeight: 500, fontSize: '13px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                                  📄 Generate Contract
                                </button>
                              )}
                              {app.contractPDF && (
                                <button onClick={() => window.open(`/uploads/${app.contractPDF}`, '_blank')} style={{ padding: '10px 16px', border: 'none', backgroundColor: '#3b82f6', color: '#fff', borderRadius: '4px', cursor: 'pointer', fontWeight: 500, fontSize: '13px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                                  📥 Download Contract
                                </button>
                              )}
                            </>
                          )}
                          <button onClick={() => { setSelectedApp(app); setShowEditModal(true); }} style={{ padding: '10px 16px', border: '1px solid #4f46e5', backgroundColor: '#fff', color: '#4f46e5', borderRadius: '4px', cursor: 'pointer', fontWeight: 500, fontSize: '13px' }}>Edit</button>
                          {((statusFilter === 'Pending' || app.status === 'Returned') && !app.leaderDecision) && (
                            <>
                              <button onClick={() => handleUpdateStatus(app._id, 'Rejected')} style={{ padding: '10px 16px', border: 'none', backgroundColor: '#e11d48', color: '#fff', borderRadius: '4px', cursor: 'pointer', fontWeight: 500, fontSize: '13px' }}>Reject</button>
                              <button onClick={() => { setSelectedApp(app); setShowForwardModal(true); }} style={{ padding: '10px 16px', border: 'none', backgroundColor: '#673ab7', color: '#fff', borderRadius: '4px', cursor: 'pointer', fontWeight: 500, fontSize: '13px' }}>Forward to Leader</button>
                            </>
                          )}
                        </>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
        </div>
        )}

      {/* Forward Modal */}
      {showForwardModal && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1100 }}>
          <div style={{ backgroundColor: '#fff', padding: '32px', borderRadius: '12px', width: '400px', boxShadow: '0 20px 25px -5px rgba(0,0,0,0.1)' }}>
            <h3 style={{ margin: '0 0 16px 0', fontSize: '18px', fontWeight: 700 }}>Forward Application</h3>
            <p style={{ margin: '0 0 24px 0', fontSize: '14px', color: '#666' }}>Assign <strong>{selectedApp.fullName}</strong> to a Programme Leader for final approval.</p>
            
            <label style={{ display: 'block', marginBottom: '8px', fontSize: '13px', fontWeight: 600 }}>Select Programme Leader</label>
            <select 
              value={selectedLeaderId} 
              onChange={e => setSelectedLeaderId(e.target.value)}
              style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #ddd', marginBottom: '24px' }}
            >
              <option value="">-- Choose Leader --</option>
              {leaders.map(l => (
                <option key={l._id} value={l._id}>{l.name} ({l.email})</option>
              ))}
            </select>

            <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
              <button onClick={() => setShowForwardModal(false)} style={{ padding: '10px 16px', backgroundColor: '#f3f4f6', border: 'none', borderRadius: '6px', cursor: 'pointer' }}>Cancel</button>
              <button onClick={handleForward} style={{ padding: '10px 16px', backgroundColor: '#673ab7', color: '#fff', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 600 }}>Confirm Forward</button>
            </div>
          </div>
        </div>
      )}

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

      {/* Review Modal using unified component */}
      {selectedApp && !showEditModal && (
        <ApplicationDetailsModal app={selectedApp} onClose={() => setSelectedApp(null)} />
      )}

      {showEditModal && selectedApp && (
        <EditApplicationModal 
          app={selectedApp} 
          onClose={() => { setShowEditModal(false); setSelectedApp(null); }}
          onSave={() => { 
            setShowEditModal(false); 
            setSelectedApp(null); 
            fetchApplications();
            alert('Application updated successfully!');
          }} 
        />
      )}
      </div>
    </DashboardLayout>
  );
}