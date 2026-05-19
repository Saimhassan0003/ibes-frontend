import React, { useState, useEffect } from 'react';
import { ChevronDown, Plus, X, Eye, Edit, Trash2 } from 'lucide-react';
import DashboardLayout from '../components/DashboardLayout';
import axios from 'axios';
import { API_BASE_URL } from '../utils/api';

export default function IntakesPage() {
  const [intakes, setIntakes] = useState([]);
  const [programs, setPrograms] = useState([]);
  const [modules, setModules] = useState([]);
  const [activeIntakeCycles, setActiveIntakeCycles] = useState([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [loading, setLoading] = useState(true);
  const [selectedIntake, setSelectedIntake] = useState(null);
  const [newIntake, setNewIntake] = useState({
    program: '',
    module: '',
    intakeCycle: '',
    intake_code: '',
    status: 'Active'
  });
  const [editIntake, setEditIntake] = useState({
    program: '',
    module: '',
    intakeCycle: '',
    intake_code: '',
    status: 'Active'
  });

  useEffect(() => {
    fetchIntakes();
    fetchPrograms();
  }, []);

  const fetchIntakes = async () => {
    try {
      setLoading(true);
      const res = await axios.get(`${API_BASE_URL}/intakes`);
      setIntakes(res.data || []);
      // Mock active intake cycles - replace with API call
      setActiveIntakeCycles(['September 2025', 'January 2026', 'May 2026', 'September 2026']);
    } catch (error) {
      console.error('Error fetching intakes:', error);
      // Set mock data if API doesn't exist yet
      setIntakes([]);
      setActiveIntakeCycles(['September 2025', 'January 2026', 'May 2026', 'September 2026']);
    } finally {
      setLoading(false);
    }
  };

  const fetchPrograms = async () => {
    try {
      const res = await axios.get(`${API_BASE_URL}/programs`);
      setPrograms(res.data || []);
    } catch (error) {
      console.error('Error fetching programs:', error);
    }
  };

  const fetchModulesByProgram = async (programId) => {
    try {
      if (!programId) {
        setModules([]);
        return;
      }
      const res = await axios.get(`${API_BASE_URL}/modules/program/${programId}`);
      setModules(res.data || []);
    } catch (error) {
      console.error('Error fetching modules:', error);
      setModules([]);
    }
  };

  const handleAddIntake = async () => {
    try {
      await axios.post(`${API_BASE_URL}/intakes`, newIntake);
      setShowAddModal(false);
      setNewIntake({ program: '', module: '', intakeCycle: '', intake_code: '', status: 'Active' });
      fetchIntakes();
    } catch (error) {
      console.error('Error adding intake:', error);
      alert('Error adding intake');
    }
  };

  const handleViewIntake = (intake) => {
    setSelectedIntake(intake);
    setShowViewModal(true);
  };

  const handleEditIntake = (intake) => {
    setSelectedIntake(intake);
    const programId = intake.program?._id || intake.program || '';
    setEditIntake({
      program: programId,
      module: intake.module || '',
      intakeCycle: intake.intakeCycle || '',
      intake_code: intake.intake_code || '',
      status: intake.status || 'Active'
    });
    if (programId) {
      fetchModulesByProgram(programId);
    }
    setShowEditModal(true);
  };

  const handleUpdateIntake = async () => {
    try {
      await axios.put(`${API_BASE_URL}/intakes/${selectedIntake._id}`, editIntake);
      setShowEditModal(false);
      fetchIntakes();
      alert('Intake updated successfully');
    } catch (error) {
      console.error('Error updating intake:', error);
      alert('Error updating intake');
    }
  };

  const handleDeleteIntake = async (id) => {
    if (window.confirm('Are you sure you want to delete this intake?')) {
      try {
        await axios.delete(`${API_BASE_URL}/intakes/${id}`);
        fetchIntakes();
        alert('Intake deleted successfully');
      } catch (error) {
        console.error('Error deleting intake:', error);
        alert('Error deleting intake');
      }
    }
  };

  return (
    <DashboardLayout title="Intakes">
      <div style={{ padding: '30px' }}>
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
          <div>
            <h1 style={{ fontSize: '28px', fontWeight: 600, margin: 0, color: '#1e293b' }}>Intakes</h1>
            <p style={{ color: '#64748b', marginTop: '8px', fontSize: '14px' }}>Manage academic intake cycles and registrations</p>
          </div>
          <button
            onClick={() => setShowAddModal(true)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              padding: '10px 20px',
              backgroundColor: '#2563eb',
              color: '#fff',
              border: 'none',
              borderRadius: '6px',
              cursor: 'pointer',
              fontSize: '14px',
              fontWeight: 500,
              transition: 'background 0.2s'
            }}
            onMouseEnter={(e) => e.target.style.backgroundColor = '#1d4ed8'}
            onMouseLeave={(e) => e.target.style.backgroundColor = '#2563eb'}
          >
            <Plus size={18} />
            Add Intake
          </button>
        </div>

        {/* Academic Intakes Card */}
        <div style={{ marginBottom: '30px' }}>
          <div style={{
            backgroundColor: '#fff',
            borderRadius: '8px',
            border: '1px solid #e2e8f0',
            overflow: 'hidden',
            boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
          }}>
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              padding: '20px 24px',
              backgroundColor: '#f8fafc',
              borderBottom: '1px solid #e2e8f0'
            }}>
              <div>
                <h2 style={{ fontSize: '16px', fontWeight: 600, margin: 0, color: '#1e293b' }}>Academic Intakes</h2>
                <p style={{ fontSize: '13px', color: '#64748b', margin: '4px 0 0 0' }}>
                  {intakes.length} intakes • {intakes.length} assignments
                </p>
              </div>
            </div>

            {/* Intake Cycles Tags */}
            <div style={{ padding: '20px 24px' }}>
              <p style={{ fontSize: '12px', color: '#64748b', fontWeight: 500, marginBottom: '12px', textTransform: 'uppercase' }}>
                ACTIVE INTAKE CYCLES
              </p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px' }}>
                {activeIntakeCycles.map((cycle) => (
                  <div key={cycle} style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '8px',
                    padding: '6px 12px',
                    backgroundColor: '#d1fae5',
                    color: '#065f46',
                    borderRadius: '20px',
                    fontSize: '13px',
                    fontWeight: 500
                  }}>
                    <span>●</span>
                    {cycle}
                    <X size={14} style={{ cursor: 'pointer' }} />
                  </div>
                ))}
              </div>
            </div>

            {/* Intakes Table */}
            <div style={{ overflow: 'x' }}>
              <table style={{
                width: '100%',
                borderCollapse: 'collapse',
                fontSize: '14px'
              }}>
                <thead>
                  <tr style={{ backgroundColor: '#f8fafc', borderTop: '1px solid #e2e8f0', borderBottom: '1px solid #e2e8f0' }}>
                    <th style={{ padding: '12px 24px', textAlign: 'left', fontWeight: 600, color: '#64748b', fontSize: '12px', textTransform: 'uppercase' }}>Programme</th>
                    <th style={{ padding: '12px 24px', textAlign: 'left', fontWeight: 600, color: '#64748b', fontSize: '12px', textTransform: 'uppercase' }}>Programme Module</th>
                    <th style={{ padding: '12px 24px', textAlign: 'left', fontWeight: 600, color: '#64748b', fontSize: '12px', textTransform: 'uppercase' }}>Intake</th>
                    <th style={{ padding: '12px 24px', textAlign: 'left', fontWeight: 600, color: '#64748b', fontSize: '12px', textTransform: 'uppercase' }}>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {intakes.length === 0 ? (
                    <tr>
                      <td colSpan="4" style={{ padding: '40px 24px', textAlign: 'center', color: '#94a3b8' }}>
                        No intakes found. Add your first intake to get started.
                      </td>
                    </tr>
                  ) : (
                    intakes.map((intake, idx) => (
                      <tr key={idx} style={{ borderBottom: '1px solid #e2e8f0', ':hover': { backgroundColor: '#f8fafc' } }}>
                        <td style={{ padding: '12px 24px', color: '#1e293b' }}>{intake.program?.title || intake.programTitle || 'N/A'}</td>
                        <td style={{ padding: '12px 24px', color: '#1e293b' }}>{intake.module || 'N/A'}</td>
                        <td style={{ padding: '12px 24px', color: '#1e293b' }}>{intake.intakeCycle || 'N/A'}</td>
                        <td style={{ padding: '12px 24px', display: 'flex', gap: '8px', alignItems: 'center' }}>
                          <button
                            onClick={() => handleViewIntake(intake)}
                            style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '6px',
                              padding: '6px 12px',
                              backgroundColor: '#3b82f6',
                              color: '#fff',
                              border: 'none',
                              borderRadius: '4px',
                              fontSize: '12px',
                              fontWeight: 500,
                              cursor: 'pointer',
                              transition: 'background 0.2s'
                            }}
                            onMouseEnter={(e) => e.target.style.backgroundColor = '#2563eb'}
                            onMouseLeave={(e) => e.target.style.backgroundColor = '#3b82f6'}
                          >
                            <Eye size={14} />
                            View
                          </button>
                          <button
                            onClick={() => handleEditIntake(intake)}
                            style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '6px',
                              padding: '6px 12px',
                              backgroundColor: '#10b981',
                              color: '#fff',
                              border: 'none',
                              borderRadius: '4px',
                              fontSize: '12px',
                              fontWeight: 500,
                              cursor: 'pointer',
                              transition: 'background 0.2s'
                            }}
                            onMouseEnter={(e) => e.target.style.backgroundColor = '#059669'}
                            onMouseLeave={(e) => e.target.style.backgroundColor = '#10b981'}
                          >
                            <Edit size={14} />
                            Update
                          </button>
                          <button
                            onClick={() => handleDeleteIntake(intake._id)}
                            style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '6px',
                              padding: '6px 12px',
                              backgroundColor: '#ef4444',
                              color: '#fff',
                              border: 'none',
                              borderRadius: '4px',
                              fontSize: '12px',
                              fontWeight: 500,
                              cursor: 'pointer',
                              transition: 'background 0.2s'
                            }}
                            onMouseEnter={(e) => e.target.style.backgroundColor = '#dc2626'}
                            onMouseLeave={(e) => e.target.style.backgroundColor = '#ef4444'}
                          >
                            <Trash2 size={14} />
                            Delete
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      {/* Add Intake Modal */}
      {showAddModal && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0,0,0,0.5)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000
        }}>
          <div style={{
            backgroundColor: '#fff',
            borderRadius: '8px',
            padding: '30px',
            maxWidth: '500px',
            width: '90%',
            boxShadow: '0 10px 40px rgba(0,0,0,0.2)'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
              <h2 style={{ fontSize: '20px', fontWeight: 600, margin: 0 }}>Add New Intake</h2>
              <button
                onClick={() => setShowAddModal(false)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '24px', color: '#64748b' }}
              >
                ×
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', marginBottom: '24px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: 500, marginBottom: '6px', color: '#1e293b' }}>Programme</label>
                <select
                  value={newIntake.program}
                  onChange={(e) => {
                    setNewIntake({ ...newIntake, program: e.target.value, module: '' });
                    fetchModulesByProgram(e.target.value);
                  }}
                  style={{
                    width: '100%',
                    padding: '10px 12px',
                    border: '1px solid #cbd5e1',
                    borderRadius: '6px',
                    fontSize: '14px',
                    fontFamily: 'inherit'
                  }}
                >
                  <option value="">Select a programme</option>
                  {programs.map((prog) => (
                    <option key={prog._id} value={prog._id}>{prog.title}</option>
                  ))}
                </select>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: 500, marginBottom: '6px', color: '#1e293b' }}>Module</label>
                <select
                  value={newIntake.module}
                  onChange={(e) => setNewIntake({ ...newIntake, module: e.target.value })}
                  disabled={!newIntake.program || modules.length === 0}
                  style={{
                    width: '100%',
                    padding: '10px 12px',
                    border: '1px solid #cbd5e1',
                    borderRadius: '6px',
                    fontSize: '14px',
                    fontFamily: 'inherit',
                    backgroundColor: (!newIntake.program || modules.length === 0) ? '#f3f4f6' : '#fff',
                    cursor: (!newIntake.program || modules.length === 0) ? 'not-allowed' : 'pointer'
                  }}
                >
                  <option value="">{!newIntake.program ? 'Select programme first' : modules.length === 0 ? 'No modules available' : 'Select a module'}</option>
                  {modules.map((mod) => (
                    <option key={mod._id} value={mod._id}>{mod.title}</option>
                  ))}
                </select>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: 500, marginBottom: '6px', color: '#1e293b' }}>Intake Cycle</label>
                <select
                  value={newIntake.intakeCycle}
                  onChange={(e) => setNewIntake({ ...newIntake, intakeCycle: e.target.value })}
                  style={{
                    width: '100%',
                    padding: '10px 12px',
                    border: '1px solid #cbd5e1',
                    borderRadius: '6px',
                    fontSize: '14px',
                    fontFamily: 'inherit'
                  }}
                >
                  <option value="">Select intake cycle</option>
                  {activeIntakeCycles.map((cycle) => (
                    <option key={cycle} value={cycle}>{cycle}</option>
                  ))}
                </select>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: 500, marginBottom: '6px', color: '#1e293b' }}>Intake Code</label>
                <input
                  type="text"
                  value={newIntake.intake_code}
                  onChange={(e) => setNewIntake({ ...newIntake, intake_code: e.target.value })}
                  placeholder="e.g., INT2601"
                  style={{
                    width: '100%',
                    padding: '10px 12px',
                    border: '1px solid #cbd5e1',
                    borderRadius: '6px',
                    fontSize: '14px',
                    boxSizing: 'border-box'
                  }}
                />
              </div>
            </div>

            <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
              <button
                onClick={() => setShowAddModal(false)}
                style={{
                  padding: '10px 20px',
                  backgroundColor: '#e2e8f0',
                  color: '#1e293b',
                  border: 'none',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  fontWeight: 500,
                  fontSize: '14px'
                }}
              >
                Cancel
              </button>
              <button
                onClick={handleAddIntake}
                style={{
                  padding: '10px 20px',
                  backgroundColor: '#2563eb',
                  color: '#fff',
                  border: 'none',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  fontWeight: 500,
                  fontSize: '14px'
                }}
              >
                Add Intake
              </button>
            </div>
          </div>
        </div>
      )}

      {/* View Intake Modal */}
      {showViewModal && selectedIntake && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0,0,0,0.5)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000
        }}>
          <div style={{
            backgroundColor: '#fff',
            borderRadius: '8px',
            padding: '30px',
            maxWidth: '500px',
            width: '90%',
            boxShadow: '0 10px 40px rgba(0,0,0,0.2)'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
              <h2 style={{ fontSize: '20px', fontWeight: 600, margin: 0 }}>View Intake Details</h2>
              <button
                onClick={() => setShowViewModal(false)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '24px', color: '#64748b' }}
              >
                ×
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', marginBottom: '24px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: 500, marginBottom: '6px', color: '#64748b' }}>Programme</label>
                <p style={{ fontSize: '14px', color: '#1e293b', margin: 0, padding: '10px 12px', backgroundColor: '#f8fafc', borderRadius: '6px' }}>
                  {selectedIntake.program?.title || selectedIntake.programTitle || 'N/A'}
                </p>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: 500, marginBottom: '6px', color: '#64748b' }}>Module</label>
                <p style={{ fontSize: '14px', color: '#1e293b', margin: 0, padding: '10px 12px', backgroundColor: '#f8fafc', borderRadius: '6px' }}>
                  {selectedIntake.module || 'N/A'}
                </p>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: 500, marginBottom: '6px', color: '#64748b' }}>Intake Cycle</label>
                <p style={{ fontSize: '14px', color: '#1e293b', margin: 0, padding: '10px 12px', backgroundColor: '#f8fafc', borderRadius: '6px' }}>
                  {selectedIntake.intakeCycle || 'N/A'}
                </p>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: 500, marginBottom: '6px', color: '#64748b' }}>Intake Code</label>
                <p style={{ fontSize: '14px', color: '#1e293b', margin: 0, padding: '10px 12px', backgroundColor: '#f8fafc', borderRadius: '6px' }}>
                  {selectedIntake.intake_code || 'N/A'}
                </p>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: 500, marginBottom: '6px', color: '#64748b' }}>Status</label>
                <p style={{ fontSize: '14px', color: '#1e293b', margin: 0, padding: '10px 12px', backgroundColor: '#f8fafc', borderRadius: '6px' }}>
                  {selectedIntake.status || 'Active'}
                </p>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
              <button
                onClick={() => setShowViewModal(false)}
                style={{
                  padding: '10px 20px',
                  backgroundColor: '#2563eb',
                  color: '#fff',
                  border: 'none',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  fontWeight: 500,
                  fontSize: '14px'
                }}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Intake Modal */}
      {showEditModal && selectedIntake && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0,0,0,0.5)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000
        }}>
          <div style={{
            backgroundColor: '#fff',
            borderRadius: '8px',
            padding: '30px',
            maxWidth: '500px',
            width: '90%',
            boxShadow: '0 10px 40px rgba(0,0,0,0.2)'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
              <h2 style={{ fontSize: '20px', fontWeight: 600, margin: 0 }}>Update Intake</h2>
              <button
                onClick={() => setShowEditModal(false)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '24px', color: '#64748b' }}
              >
                ×
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', marginBottom: '24px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: 500, marginBottom: '6px', color: '#1e293b' }}>Programme</label>
                <select
                  value={editIntake.program}
                  onChange={(e) => {
                    setEditIntake({ ...editIntake, program: e.target.value, module: '' });
                    fetchModulesByProgram(e.target.value);
                  }}
                  style={{
                    width: '100%',
                    padding: '10px 12px',
                    border: '1px solid #cbd5e1',
                    borderRadius: '6px',
                    fontSize: '14px',
                    fontFamily: 'inherit'
                  }}
                >
                  <option value="">Select a programme</option>
                  {programs.map((prog) => (
                    <option key={prog._id} value={prog._id}>{prog.title}</option>
                  ))}
                </select>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: 500, marginBottom: '6px', color: '#1e293b' }}>Module</label>
                <select
                  value={editIntake.module}
                  onChange={(e) => setEditIntake({ ...editIntake, module: e.target.value })}
                  disabled={!editIntake.program || modules.length === 0}
                  style={{
                    width: '100%',
                    padding: '10px 12px',
                    border: '1px solid #cbd5e1',
                    borderRadius: '6px',
                    fontSize: '14px',
                    fontFamily: 'inherit',
                    backgroundColor: (!editIntake.program || modules.length === 0) ? '#f3f4f6' : '#fff',
                    cursor: (!editIntake.program || modules.length === 0) ? 'not-allowed' : 'pointer'
                  }}
                >
                  <option value="">{!editIntake.program ? 'Select programme first' : modules.length === 0 ? 'No modules available' : 'Select a module'}</option>
                  {modules.map((mod) => (
                    <option key={mod._id} value={mod._id}>{mod.title}</option>
                  ))}
                </select>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: 500, marginBottom: '6px', color: '#1e293b' }}>Intake Cycle</label>
                <select
                  value={editIntake.intakeCycle}
                  onChange={(e) => setEditIntake({ ...editIntake, intakeCycle: e.target.value })}
                  style={{
                    width: '100%',
                    padding: '10px 12px',
                    border: '1px solid #cbd5e1',
                    borderRadius: '6px',
                    fontSize: '14px',
                    fontFamily: 'inherit'
                  }}
                >
                  <option value="">Select intake cycle</option>
                  {activeIntakeCycles.map((cycle) => (
                    <option key={cycle} value={cycle}>{cycle}</option>
                  ))}
                </select>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: 500, marginBottom: '6px', color: '#1e293b' }}>Intake Code</label>
                <input
                  type="text"
                  value={editIntake.intake_code}
                  onChange={(e) => setEditIntake({ ...editIntake, intake_code: e.target.value })}
                  placeholder="e.g., INT2601"
                  style={{
                    width: '100%',
                    padding: '10px 12px',
                    border: '1px solid #cbd5e1',
                    borderRadius: '6px',
                    fontSize: '14px',
                    boxSizing: 'border-box'
                  }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: 500, marginBottom: '6px', color: '#1e293b' }}>Status</label>
                <select
                  value={editIntake.status}
                  onChange={(e) => setEditIntake({ ...editIntake, status: e.target.value })}
                  style={{
                    width: '100%',
                    padding: '10px 12px',
                    border: '1px solid #cbd5e1',
                    borderRadius: '6px',
                    fontSize: '14px',
                    fontFamily: 'inherit'
                  }}
                >
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                  <option value="Closed">Closed</option>
                </select>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
              <button
                onClick={() => setShowEditModal(false)}
                style={{
                  padding: '10px 20px',
                  backgroundColor: '#e2e8f0',
                  color: '#1e293b',
                  border: 'none',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  fontWeight: 500,
                  fontSize: '14px'
                }}
              >
                Cancel
              </button>
              <button
                onClick={handleUpdateIntake}
                style={{
                  padding: '10px 20px',
                  backgroundColor: '#2563eb',
                  color: '#fff',
                  border: 'none',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  fontWeight: 500,
                  fontSize: '14px'
                }}
              >
                Update Intake
              </button>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
