import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { Plus, Edit2, Trash2, Eye, EyeOff, BookOpen, ChevronLeft, FileText, ChevronRight } from 'lucide-react';
import DashboardLayout from '../components/DashboardLayout';
import { API_BASE_URL } from '../utils/api';

export default function ManagePrograms() {
  const navigate = useNavigate();
  const [programs, setPrograms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [currentProgram, setCurrentProgram] = useState({ title: '', description: '', visibility: true });
  const [appCounts, setAppCounts] = useState({});

  useEffect(() => {
    const userJson = localStorage.getItem('user');
    if (!userJson) { navigate('/login'); return; }
    const user = JSON.parse(userJson);
    if (user.role !== 'Admin') { navigate('/login'); return; }
    fetchPrograms();
    fetchAppCounts();
  }, []);

  const fetchPrograms = async () => {
    try {
      setLoading(true);
      const res = await axios.get(`${API_BASE_URL}/programs`);
      setPrograms(res.data);
    } catch (error) {
      console.error('Error fetching programs:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchAppCounts = async () => {
    try {
      const res = await axios.get(`${API_BASE_URL}/applications`);
      const counts = {};
      res.data.forEach(app => {
        const prog = app.ibesProgrammes || 'Unassigned';
        counts[prog] = (counts[prog] || 0) + 1;
      });
      setAppCounts(counts);
    } catch (error) {
      console.error('Error fetching app counts:', error);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      if (currentProgram._id) {
        await axios.put(`${API_BASE_URL}/programs/${currentProgram._id}`, currentProgram);
      } else {
        await axios.post(`${API_BASE_URL}/programs`, currentProgram);
      }
      setShowModal(false);
      setCurrentProgram({ title: '', description: '', visibility: true });
      fetchPrograms();
    } catch (error) {
      alert('Error saving program');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this program? This action cannot be undone.')) {
      try {
        await axios.delete(`${API_BASE_URL}/programs/${id}`);
        fetchPrograms();
      } catch (error) {
        alert('Error deleting program');
      }
    }
  };

  const toggleVisibility = async (id, currentVisibility) => {
    try {
      await axios.patch(`${API_BASE_URL}/programs/${id}/visibility`, { visibility: !currentVisibility });
      fetchPrograms();
    } catch (error) {
      alert('Error updating visibility');
    }
  };

  const colors = ['#002677', '#7c3aed', '#0891b2', '#059669', '#d97706', '#dc2626', '#6366f1', '#0d9488'];

  return (
    <DashboardLayout title="Manage Programs">
      <div style={{ maxWidth: '1100px', margin: '0 auto' }}>
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px' }}>
          <div>
            <button onClick={() => navigate('/admin')} style={{ background: 'none', border: 'none', display: 'flex', alignItems: 'center', gap: '8px', color: '#64748b', cursor: 'pointer', fontSize: '14px', fontWeight: 500, padding: 0, marginBottom: '12px' }}>
              <ChevronLeft size={18} /> Back to Dashboard
            </button>
            <h2 style={{ margin: '0 0 4px 0', fontSize: '24px', fontWeight: 700, color: '#1e293b' }}>All Programs</h2>
            <p style={{ margin: 0, fontSize: '14px', color: '#64748b' }}>{programs.length} programs registered in the system</p>
          </div>
          <button
            onClick={() => { setCurrentProgram({ title: '', description: '', visibility: true }); setShowModal(true); }}
            style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '12px 24px', backgroundColor: '#002677', color: '#fff', border: 'none', borderRadius: '8px', fontWeight: 600, cursor: 'pointer', fontSize: '14px', boxShadow: '0 4px 12px rgba(0,38,119,0.3)' }}
          >
            <Plus size={18} /> Add New Program
          </button>
        </div>

        {/* Program Cards Grid */}
        {loading ? (
          <div style={{ textAlign: 'center', padding: '60px', color: '#64748b' }}>Loading programs...</div>
        ) : programs.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '80px', backgroundColor: '#fff', borderRadius: '16px', border: '1px solid #f0f0f0', boxShadow: '0 4px 12px rgba(0,0,0,0.04)' }}>
            <BookOpen size={56} style={{ color: '#cbd5e1', marginBottom: '16px' }} />
            <h3 style={{ color: '#64748b', fontWeight: 600, margin: '0 0 8px' }}>No Programs Yet</h3>
            <p style={{ color: '#94a3b8', fontSize: '14px', margin: 0 }}>Click "Add New Program" to create your first program.</p>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: '24px' }}>
            {programs.map((p, idx) => {
              const accentColor = colors[idx % colors.length];
              const count = appCounts[p.title] || 0;

              return (
                <div key={p._id} style={{
                  backgroundColor: '#fff',
                  borderRadius: '16px',
                  border: '1px solid #f0f0f0',
                  overflow: 'hidden',
                  boxShadow: '0 4px 12px rgba(0,0,0,0.04)',
                  transition: 'all 0.25s ease',
                  cursor: 'default',
                  position: 'relative'
                }}
                  onMouseEnter={(e) => { e.currentTarget.style.boxShadow = '0 12px 28px rgba(0,0,0,0.1)'; e.currentTarget.style.transform = 'translateY(-4px)'; }}
                  onMouseLeave={(e) => { e.currentTarget.style.boxShadow = '0 4px 12px rgba(0,0,0,0.04)'; e.currentTarget.style.transform = 'translateY(0)'; }}
                >
                  {/* Color Top Bar */}
                  <div style={{ height: '6px', backgroundColor: accentColor }} />

                  <div style={{ padding: '24px' }}>
                    {/* Title Row */}
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flex: 1 }}>
                        <div style={{ width: '44px', height: '44px', borderRadius: '12px', backgroundColor: `${accentColor}12`, display: 'flex', alignItems: 'center', justifyContent: 'center', color: accentColor, flexShrink: 0 }}>
                          <BookOpen size={22} />
                        </div>
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 700, color: '#1e293b', lineHeight: 1.3, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                            {p.title}
                          </h3>
                        </div>
                      </div>
                      <button
                        onClick={() => toggleVisibility(p._id, p.visibility)}
                        style={{
                          display: 'flex', alignItems: 'center', gap: '4px', padding: '4px 10px',
                          backgroundColor: p.visibility ? '#dcfce7' : '#fee2e2',
                          color: p.visibility ? '#166534' : '#991b1b',
                          border: 'none', borderRadius: '20px', cursor: 'pointer', fontSize: '11px', fontWeight: 700, flexShrink: 0
                        }}
                      >
                        {p.visibility ? <Eye size={12} /> : <EyeOff size={12} />}
                        {p.visibility ? 'Visible' : 'Hidden'}
                      </button>
                    </div>

                    {/* Description */}
                    <p style={{ fontSize: '13px', color: '#64748b', margin: '0 0 20px 0', lineHeight: 1.5, minHeight: '40px' }}>
                      {p.description || 'No description provided.'}
                    </p>

                    {/* Stats Row */}
                    <div style={{ display: 'flex', gap: '16px', marginBottom: '20px' }}>
                      <div style={{ flex: 1, backgroundColor: '#f8fafc', padding: '12px', borderRadius: '8px', textAlign: 'center' }}>
                        <div style={{ fontSize: '20px', fontWeight: 800, color: accentColor }}>{count}</div>
                        <div style={{ fontSize: '11px', color: '#64748b', fontWeight: 600 }}>Applications</div>
                      </div>
                      <div style={{ flex: 1, backgroundColor: '#f8fafc', padding: '12px', borderRadius: '8px', textAlign: 'center' }}>
                        <div style={{ fontSize: '20px', fontWeight: 800, color: '#1e293b' }}>{p.visibility ? 'Active' : 'Inactive'}</div>
                        <div style={{ fontSize: '11px', color: '#64748b', fontWeight: 600 }}>Status</div>
                      </div>
                    </div>

                    {/* Action Buttons */}
                    <div style={{ display: 'flex', gap: '8px' }}>
                      <button
                        onClick={() => navigate(`/admin/programs/${p._id}`)}
                        style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', padding: '10px', backgroundColor: accentColor, color: '#fff', border: 'none', borderRadius: '8px', fontWeight: 600, fontSize: '13px', cursor: 'pointer' }}
                      >
                        <FileText size={14} /> View Applications <ChevronRight size={14} />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Add/Edit Modal */}
        {showModal && (
          <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1100 }}>
            <div style={{ backgroundColor: '#fff', padding: '32px', borderRadius: '16px', width: '440px', boxShadow: '0 25px 50px -12px rgba(0,0,0,0.15)' }}>
              <h3 style={{ margin: '0 0 24px 0', fontSize: '20px', fontWeight: 700, color: '#1e293b' }}>
                {currentProgram._id ? 'Edit Program' : 'Create New Program'}
              </h3>
              <form onSubmit={handleSave}>
                <div style={{ marginBottom: '20px' }}>
                  <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', fontWeight: 600, color: '#475569' }}>Program Title <span style={{ color: '#ef4444' }}>*</span></label>
                  <input
                    type="text"
                    value={currentProgram.title}
                    onChange={e => setCurrentProgram({ ...currentProgram, title: e.target.value })}
                    style={{ width: '100%', padding: '12px 16px', borderRadius: '8px', border: '1px solid #e2e8f0', fontSize: '15px', boxSizing: 'border-box', outline: 'none' }}
                    placeholder="e.g. Doctor of Business Administration"
                    required
                  />
                </div>
                <div style={{ marginBottom: '24px' }}>
                  <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', fontWeight: 600, color: '#475569' }}>Description</label>
                  <textarea
                    value={currentProgram.description}
                    onChange={e => setCurrentProgram({ ...currentProgram, description: e.target.value })}
                    style={{ width: '100%', padding: '12px 16px', borderRadius: '8px', border: '1px solid #e2e8f0', fontSize: '15px', boxSizing: 'border-box', minHeight: '100px', outline: 'none', resize: 'vertical' }}
                    placeholder="Brief description of the program..."
                  />
                </div>
                <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
                  <button type="button" onClick={() => { setShowModal(false); setCurrentProgram({ title: '', description: '', visibility: true }); }} style={{ padding: '12px 20px', backgroundColor: '#f3f4f6', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 600, color: '#64748b' }}>Cancel</button>
                  <button type="submit" style={{ padding: '12px 24px', backgroundColor: '#002677', color: '#fff', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 600 }}>
                    {currentProgram._id ? 'Update Program' : 'Create Program'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
