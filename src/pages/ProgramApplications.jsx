import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { ChevronLeft, Clock, CheckCircle, XCircle, FileText, BookOpen, Bell } from 'lucide-react';
import DashboardLayout from '../components/DashboardLayout';
import ApplicationDetailsModal from '../components/ApplicationDetailsModal';
import EditApplicationModal from '../components/EditApplicationModal';
import { API_BASE_URL } from '../utils/api';

export default function ProgramApplications() {
  const { programId } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const statusFilter = searchParams.get('status') || 'All';
  const navigate = useNavigate();

  const [program, setProgram] = useState(null);
  const [applications, setApplications] = useState([]);
  const [leaders, setLeaders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedApp, setSelectedApp] = useState(null);
  const [editingApp, setEditingApp] = useState(null);
  const [showForwardModal, setShowForwardModal] = useState(false);
  const [selectedLeaderId, setSelectedLeaderId] = useState('');

  useEffect(() => {
    const userJson = localStorage.getItem('user');
    if (!userJson) { navigate('/login'); return; }
    const user = JSON.parse(userJson);
    if (user.role !== 'Admin') { navigate('/login'); return; }
    fetchData();
  }, [programId]);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [progRes, appRes, leaderRes] = await Promise.all([
        axios.get(`${API_BASE_URL}/programs`),
        axios.get(`${API_BASE_URL}/applications`),
        axios.get(`${API_BASE_URL}/users/leaders`)
      ]);
      const foundProgram = progRes.data.find(p => p._id === programId);
      setProgram(foundProgram || null);
      // Filter applications for this program
      const filtered = appRes.data.filter(a => {
        if (!foundProgram) return false;
        return a.ibesProgrammes === foundProgram.title;
      });
      setApplications(filtered);
      setLeaders(leaderRes.data);
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleForward = async () => {
    if (!selectedLeaderId) return alert('Please select a leader');
    try {
      await axios.patch(`${API_BASE_URL}/applications/${selectedApp._id}/forward`, { leaderId: selectedLeaderId });
      alert('Application forwarded successfully!');
      setShowForwardModal(false);
      setSelectedApp(null);
      fetchData();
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
      fetchData();
    } catch (error) {
      alert('Failed to update status');
    }
  };

  const stats = {
    total: applications.length,
    pending: applications.filter(a => ['New', 'Forwarded'].includes(a.status || 'New')).length,
    approved: applications.filter(a => a.status === 'Approved').length,
    rejected: applications.filter(a => a.status === 'Rejected').length
  };

  const filteredApplications = statusFilter === 'All'
    ? applications
    : applications.filter(app => {
        if (statusFilter === 'Pending') return ['New', 'Forwarded'].includes(app.status || 'New');
        return app.status === statusFilter;
      });

  const StatusCard = ({ title, count, active, onClick, color, icon: Icon }) => (
    <button
      onClick={onClick}
      style={{
        flex: 1, backgroundColor: '#fff', padding: '20px', borderRadius: '12px',
        border: `2px solid ${active ? color : '#f1f5f9'}`, textAlign: 'left',
        cursor: 'pointer', transition: 'all 0.2s', display: 'flex', alignItems: 'center', gap: '16px',
        boxShadow: active ? `0 8px 16px -4px ${color}22` : '0 2px 6px rgba(0,0,0,0.04)',
        position: 'relative', overflow: 'hidden'
      }}
    >
      <div style={{ backgroundColor: `${color}12`, padding: '10px', borderRadius: '10px', color }}>
        <Icon size={20} />
      </div>
      <div>
        <div style={{ fontSize: '12px', fontWeight: 600, color: '#64748b', textTransform: 'uppercase', marginBottom: '2px' }}>{title}</div>
        <div style={{ fontSize: '24px', fontWeight: 800, color: '#1e293b', lineHeight: 1 }}>{count}</div>
      </div>
      {active && <div style={{ position: 'absolute', top: 0, right: 0, width: '4px', height: '100%', backgroundColor: color }} />}
    </button>
  );

  if (!program && !loading) {
    return (
      <DashboardLayout title="Program Not Found">
        <div style={{ textAlign: 'center', padding: '60px' }}>
          <BookOpen size={56} style={{ color: '#cbd5e1', marginBottom: '16px' }} />
          <h3 style={{ color: '#64748b' }}>Program not found</h3>
          <button onClick={() => navigate('/admin/programs')} style={{ marginTop: '16px', padding: '10px 24px', backgroundColor: '#002677', color: '#fff', border: 'none', borderRadius: '8px', fontWeight: 600, cursor: 'pointer' }}>
            Back to Programs
          </button>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout title={program ? `${program.title}` : 'Loading...'}>
      <div style={{ maxWidth: '1100px', margin: '0 auto' }}>
        {/* Header */}
        <div style={{ marginBottom: '32px' }}>
          <button onClick={() => navigate('/admin/programs')} style={{ background: 'none', border: 'none', display: 'flex', alignItems: 'center', gap: '8px', color: '#64748b', cursor: 'pointer', fontSize: '14px', fontWeight: 500, padding: 0, marginBottom: '12px' }}>
            <ChevronLeft size={18} /> Back to Programs
          </button>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <div style={{ width: '48px', height: '48px', borderRadius: '12px', backgroundColor: '#002677', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff' }}>
              <BookOpen size={24} />
            </div>
            <div>
              <h2 style={{ margin: '0 0 4px 0', fontSize: '22px', fontWeight: 700, color: '#1e293b' }}>{program?.title}</h2>
              <p style={{ margin: 0, fontSize: '13px', color: '#64748b' }}>{program?.description || 'No description'} • {stats.total} total applications</p>
            </div>
          </div>
        </div>

        {/* Status Cards */}
        <div style={{ display: 'flex', gap: '16px', marginBottom: '32px' }}>
          <StatusCard title="All" count={stats.total} active={statusFilter === 'All'} onClick={() => setSearchParams({ status: 'All' })} color="#6366f1" icon={FileText} />
          <StatusCard title="Pending" count={stats.pending} active={statusFilter === 'Pending'} onClick={() => setSearchParams({ status: 'Pending' })} color="#f59e0b" icon={Clock} />
          <StatusCard title="Approved" count={stats.approved} active={statusFilter === 'Approved'} onClick={() => setSearchParams({ status: 'Approved' })} color="#10b981" icon={CheckCircle} />
          <StatusCard title="Rejected" count={stats.rejected} active={statusFilter === 'Rejected'} onClick={() => setSearchParams({ status: 'Rejected' })} color="#ef4444" icon={XCircle} />
        </div>

        {/* Applications Table */}
        <div style={{ backgroundColor: '#fff', borderRadius: '12px', boxShadow: '0 4px 12px rgba(0,0,0,0.05)', border: '1px solid #f0f0f0', overflow: 'hidden' }}>
          <div style={{ padding: '20px 28px', borderBottom: '1px solid #f0f0f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 700, color: '#1e293b' }}>
              {statusFilter === 'All' ? 'All' : statusFilter} Applications
            </h3>
            <span style={{ fontSize: '13px', color: '#64748b' }}>Showing {filteredApplications.length} of {stats.total}</span>
          </div>

          {loading ? (
            <div style={{ padding: '40px', textAlign: 'center', color: '#64748b' }}>Loading applications...</div>
          ) : filteredApplications.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '60px', color: '#64748b' }}>
              <FileText size={48} style={{ opacity: 0.2, marginBottom: '16px' }} />
              <p style={{ margin: 0, fontSize: '15px' }}>No applications found for <strong>{program?.title}</strong> with status <strong>{statusFilter}</strong>.</p>
            </div>
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead style={{ backgroundColor: '#f8fafc' }}>
                  <tr>
                    <th style={{ padding: '14px 28px', fontSize: '12px', fontWeight: 600, color: '#64748b', textTransform: 'uppercase', textAlign: 'left' }}>Applicant</th>
                    <th style={{ padding: '14px 20px', fontSize: '12px', fontWeight: 600, color: '#64748b', textTransform: 'uppercase', textAlign: 'left' }}>Type</th>
                    <th style={{ padding: '14px 20px', fontSize: '12px', fontWeight: 600, color: '#64748b', textTransform: 'uppercase', textAlign: 'left' }}>Status</th>
                    <th style={{ padding: '14px 20px', fontSize: '12px', fontWeight: 600, color: '#64748b', textTransform: 'uppercase', textAlign: 'left' }}>Submitted</th>
                    <th style={{ padding: '14px 28px', textAlign: 'right', fontSize: '12px', fontWeight: 600, color: '#64748b', textTransform: 'uppercase' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredApplications.map(app => {
                    const statusColor = app.status === 'Approved' ? '#10b981' : app.status === 'Rejected' ? '#ef4444' : '#f59e0b';
                    return (
                      <tr key={app._id} style={{ borderBottom: '1px solid #f0f0f0' }}>
                        <td style={{ padding: '16px 28px' }}>
                          <div style={{ fontWeight: 600, fontSize: '14px', color: '#1e293b' }}>{app.fullName}</div>
                          <div style={{ fontSize: '12px', color: '#64748b' }}>{app.workEmail}</div>
                        </td>
                        <td style={{ padding: '16px 20px' }}>
                          <span style={{
                            fontSize: '11px', fontWeight: 700, padding: '3px 10px', borderRadius: '12px',
                            backgroundColor: app.applicationType === 'Centre Tutor' ? '#dcfce7' : app.applicationType === 'Module Leader' ? '#fef3c7' : '#dbeafe',
                            color: app.applicationType === 'Centre Tutor' ? '#166534' : app.applicationType === 'Module Leader' ? '#92400e' : '#1e40af'
                          }}>
                            {app.applicationType}
                          </span>
                        </td>
                        <td style={{ padding: '16px 20px' }}>
                          <span style={{ fontSize: '12px', fontWeight: 700, color: statusColor, display: 'flex', alignItems: 'center', gap: '6px' }}>
                            <div style={{ width: '7px', height: '7px', borderRadius: '50%', backgroundColor: statusColor }} />
                            {app.status || 'New'}
                          </span>
                        </td>
                        <td style={{ padding: '16px 20px', fontSize: '13px', color: '#64748b' }}>
                          {new Date(app.submissionDate).toLocaleDateString()}
                        </td>
                        <td style={{ padding: '16px 28px', textAlign: 'right' }}>
                          <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
                            <button onClick={() => setSelectedApp(app)} style={{ padding: '8px 14px', border: '1px solid #6366f1', backgroundColor: '#fff', color: '#6366f1', borderRadius: '6px', cursor: 'pointer', fontWeight: 600, fontSize: '12px' }}>View</button>
                            <button onClick={() => setEditingApp(app)} style={{ padding: '8px 14px', border: '1px solid #3b82f6', backgroundColor: '#fff', color: '#3b82f6', borderRadius: '6px', cursor: 'pointer', fontWeight: 600, fontSize: '12px' }}>Edit</button>
                            {['New', 'Forwarded'].includes(app.status || 'New') && (
                              <>
                                <button onClick={() => handleUpdateStatus(app._id, 'Rejected')} style={{ padding: '8px 14px', border: 'none', backgroundColor: '#fef2f2', color: '#dc2626', borderRadius: '6px', cursor: 'pointer', fontWeight: 600, fontSize: '12px' }}>Reject</button>
                                <button onClick={() => { setSelectedApp(app); setShowForwardModal(true); }} style={{ padding: '8px 14px', border: 'none', backgroundColor: '#002677', color: '#fff', borderRadius: '6px', cursor: 'pointer', fontWeight: 600, fontSize: '12px' }}>Forward</button>
                              </>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Forward Modal */}
        {showForwardModal && selectedApp && (
          <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1100 }}>
            <div style={{ backgroundColor: '#fff', padding: '32px', borderRadius: '12px', width: '420px', boxShadow: '0 20px 25px -5px rgba(0,0,0,0.1)' }}>
              <h3 style={{ margin: '0 0 16px 0', fontSize: '18px', fontWeight: 700, color: '#1e293b' }}>Forward Application</h3>
              <p style={{ margin: '0 0 24px 0', fontSize: '14px', color: '#64748b' }}>Assign <strong>{selectedApp.fullName}</strong> to a Programme Leader for review.</p>
              <label style={{ display: 'block', marginBottom: '8px', fontSize: '13px', fontWeight: 600 }}>Select Programme Leader</label>
              <select
                value={selectedLeaderId}
                onChange={e => setSelectedLeaderId(e.target.value)}
                style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #e2e8f0', marginBottom: '24px', boxSizing: 'border-box' }}
              >
                <option value="">-- Choose Leader --</option>
                {leaders.map(l => (
                  <option key={l._id} value={l._id}>{l.name} ({l.email})</option>
                ))}
              </select>
              <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
                <button onClick={() => { setShowForwardModal(false); setSelectedApp(null); }} style={{ padding: '10px 16px', backgroundColor: '#f3f4f6', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 600, color: '#64748b' }}>Cancel</button>
                <button onClick={handleForward} style={{ padding: '10px 20px', backgroundColor: '#002677', color: '#fff', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 600 }}>Confirm Forward</button>
              </div>
            </div>
          </div>
        )}

        {/* Application Details Modal */}
        {selectedApp && !showForwardModal && (
          <ApplicationDetailsModal app={selectedApp} onClose={() => setSelectedApp(null)} />
        )}

        {/* Edit Application Modal */}
        {editingApp && (
          <EditApplicationModal 
            app={editingApp} 
            onClose={() => setEditingApp(null)} 
            onSave={() => {
              setEditingApp(null);
              fetchData();
            }} 
          />
        )}
      </div>
    </DashboardLayout>
  );
}
