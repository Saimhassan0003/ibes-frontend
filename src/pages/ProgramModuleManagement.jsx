import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { Plus, Edit2, Trash2, Eye, EyeOff, BookOpen, ChevronLeft, ChevronDown, ChevronRight, X } from 'lucide-react';
import DashboardLayout from '../components/DashboardLayout';
import { API_BASE_URL } from '../utils/api';

const HARDCODED_PROGRAMS = {
  'Bachelor of Science (Hons) in Computer Science': [
    'Programming Languages (Bridging Module)',
    'Database Programming',
    'Applied Project'
  ],
  'Bachelor of Arts in Education': [
    'Educational Theory and Practice',
    'Curriculum Development',
    'Applied Project'
  ],
  'Bachelors of Arts(Hons) in Business Administration': [
    'Business Management Fundamentals',
    'Finance and Accounting',
    'Strategic Management',
    'Applied Project'
  ],
  'Master of Education - M.Ed': [
    'Advanced Educational Research',
    'Educational Leadership',
    'Curriculum Innovation',
    'Applied Project'
  ],
  'Master of Business Administration': [
    'Strategic Management',
    'Finance and Control',
    'Organizational Behavior',
    'Applied Project'
  ],
  'Mastère TESOL': [
    'Language Teaching Methodology',
    'Applied Linguistics',
    'Assessment and Evaluation',
    'Applied Project'
  ],
  'Doctor of Education (EdD) Research Mode': [
    'Research Methodology',
    'Advanced Educational Studies',
    'Dissertation'
  ],
  'Doctor of Education (EdD) Mixed Mode': [
    'Research Methodology',
    'Advanced Educational Studies',
    'Professional Development',
    'Dissertation'
  ],
  'Doctor of Business Administration (Research)': [
    'Research Methodology',
    'Advanced Business Studies',
    'Dissertation'
  ],
  'Doctor of Business Administration (DBA) Mixed Mode': [
    'Research Methodology',
    'Advanced Business Studies',
    'Professional Development',
    'Dissertation'
  ]
};

export default function ProgramModuleManagement() {
  const navigate = useNavigate();
  const [programs, setPrograms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showProgramModal, setShowProgramModal] = useState(false);
  const [showModuleModal, setShowModuleModal] = useState(false);
  const [currentProgram, setCurrentProgram] = useState(null);
  const [currentModule, setCurrentModule] = useState({ name: '', description: '' });
  const [expandedProgram, setExpandedProgram] = useState(null);
  const [programModules, setProgramModules] = useState({});
  const [editingProgramForm, setEditingProgramForm] = useState({ title: '', description: '', visibility: true });
  const [editingModuleIndex, setEditingModuleIndex] = useState(null);
  const [isEditingModule, setIsEditingModule] = useState(false);

  useEffect(() => {
    const userJson = localStorage.getItem('user');
    if (!userJson) { navigate('/login'); return; }
    const user = JSON.parse(userJson);
    if (user.role !== 'Admin') { navigate('/login'); return; }
    fetchPrograms();
  }, []);

  const fetchPrograms = async () => {
    try {
      setLoading(true);
      const res = await axios.get(`${API_BASE_URL}/programs`);
      setPrograms(res.data);
      
      // Initialize modules for each program
      const modulesMap = {};
      res.data.forEach(p => {
        modulesMap[p._id] = HARDCODED_PROGRAMS[p.title] || [];
      });
      setProgramModules(modulesMap);
    } catch (error) {
      console.error('Error fetching programs:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddProgram = () => {
    setCurrentProgram(null);
    setEditingProgramForm({ title: '', description: '', visibility: true });
    setShowProgramModal(true);
  };

  const handleEditProgram = (program) => {
    setCurrentProgram(program);
    setEditingProgramForm({ title: program.title, description: program.description, visibility: program.visibility });
    setShowProgramModal(true);
  };

  const handleSaveProgram = async (e) => {
    e.preventDefault();
    try {
      if (currentProgram?._id) {
        await axios.put(`${API_BASE_URL}/programs/${currentProgram._id}`, editingProgramForm);
      } else {
        await axios.post(`${API_BASE_URL}/programs`, editingProgramForm);
      }
      setShowProgramModal(false);
      fetchPrograms();
    } catch (error) {
      alert('Error saving program');
    }
  };

  const handleDeleteProgram = async (id) => {
    if (window.confirm('Delete this program? This cannot be undone.')) {
      try {
        await axios.delete(`${API_BASE_URL}/programs/${id}`);
        fetchPrograms();
      } catch (error) {
        alert('Error deleting program');
      }
    }
  };

  const handleToggleVisibility = async (program) => {
    try {
      await axios.patch(`${API_BASE_URL}/programs/${program._id}/visibility`, { visibility: !program.visibility });
      fetchPrograms();
    } catch (error) {
      alert('Error updating visibility');
    }
  };

  const handleAddModule = (programId) => {
    setCurrentProgram(programs.find(p => p._id === programId));
    setCurrentModule({ name: '', description: '' });
    setShowModuleModal(true);
  };

  const handleSaveModule = () => {
    if (!currentModule.name.trim()) {
      alert('Module name is required');
      return;
    }

    setProgramModules(prev => ({
      ...prev,
      [currentProgram._id]: [...(prev[currentProgram._id] || []), currentModule.name]
    }));
    
    setShowModuleModal(false);
    setCurrentModule({ name: '', description: '' });
  };

  const handleDeleteModule = (programId, moduleName) => {
    if (window.confirm('Delete this module?')) {
      setProgramModules(prev => ({
        ...prev,
        [programId]: prev[programId].filter(m => m !== moduleName)
      }));
    }
  };

  const handleEditModule = (programId, moduleIndex, moduleName) => {
    setCurrentProgram(programs.find(p => p._id === programId));
    setEditingModuleIndex(moduleIndex);
    setCurrentModule({ name: moduleName, description: '' });
    setIsEditingModule(true);
    setShowModuleModal(true);
  };

  const handleUpdateModule = () => {
    if (!currentModule.name.trim()) {
      alert('Module name is required');
      return;
    }

    setProgramModules(prev => {
      const programId = currentProgram._id;
      const updatedModules = [...(prev[programId] || [])];
      updatedModules[editingModuleIndex] = currentModule.name;
      return {
        ...prev,
        [programId]: updatedModules
      };
    });

    setShowModuleModal(false);
    setCurrentModule({ name: '', description: '' });
    setEditingModuleIndex(null);
    setIsEditingModule(false);
  };

  const colors = ['#002677', '#7c3aed', '#0891b2', '#059669', '#d97706', '#dc2626', '#6366f1', '#0d9488'];

  return (
    <DashboardLayout title="Programs & Modules">
      <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px' }}>
          <div>
            <button onClick={() => navigate('/admin')} style={{ background: 'none', border: 'none', display: 'flex', alignItems: 'center', gap: '8px', color: '#64748b', cursor: 'pointer', fontSize: '14px', fontWeight: 500, padding: 0, marginBottom: '12px' }}>
              <ChevronLeft size={18} /> Back to Dashboard
            </button>
            <h2 style={{ margin: '0 0 4px 0', fontSize: '28px', fontWeight: 700, color: '#1e293b' }}>Programs & Modules</h2>
            <p style={{ margin: 0, fontSize: '14px', color: '#64748b' }}>{programs.length} programs with flexible module management</p>
          </div>
          <button
            onClick={handleAddProgram}
            style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '12px 24px', backgroundColor: '#002677', color: '#fff', border: 'none', borderRadius: '8px', fontWeight: 600, cursor: 'pointer', fontSize: '14px', boxShadow: '0 4px 12px rgba(0,38,119,0.3)' }}
          >
            <Plus size={18} /> Add Program
          </button>
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: '60px', color: '#64748b' }}>Loading...</div>
        ) : programs.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '80px', backgroundColor: '#fff', borderRadius: '16px', border: '1px solid #f0f0f0' }}>
            <BookOpen size={56} style={{ color: '#cbd5e1', marginBottom: '16px' }} />
            <h3 style={{ color: '#64748b', fontWeight: 600, margin: '0 0 8px' }}>No Programs</h3>
            <p style={{ color: '#94a3b8', fontSize: '14px', margin: 0 }}>Click "Add Program" to get started.</p>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '16px' }}>
            {programs.map((program, idx) => {
              const accentColor = colors[idx % colors.length];
              const modules = programModules[program._id] || [];
              const isExpanded = expandedProgram === program._id;

              return (
                <div key={program._id} style={{
                  backgroundColor: '#fff',
                  borderRadius: '12px',
                  border: '1px solid #e2e8f0',
                  overflow: 'hidden',
                  boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
                  transition: 'all 0.2s'
                }}>
                  {/* Program Header */}
                  <div style={{
                    padding: '20px',
                    display: 'grid',
                    gridTemplateColumns: '1fr auto auto auto',
                    gap: '12px',
                    alignItems: 'center',
                    backgroundColor: isExpanded ? '#f8fafc' : '#fff',
                    borderBottom: isExpanded ? '1px solid #e2e8f0' : 'none'
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <button
                        onClick={() => setExpandedProgram(isExpanded ? null : program._id)}
                        style={{ background: 'none', border: 'none', padding: 0, cursor: 'pointer', color: '#64748b' }}
                      >
                        <ChevronDown size={20} style={{ transform: isExpanded ? 'rotate(0)' : 'rotate(-90deg)', transition: 'transform 0.2s' }} />
                      </button>
                      <div style={{ flex: 1 }}>
                        <h3 style={{ margin: '0 0 4px 0', fontSize: '16px', fontWeight: 700, color: '#1e293b' }}>{program.title}</h3>
                        <p style={{ margin: 0, fontSize: '13px', color: '#64748b' }}>{modules.length} modules</p>
                      </div>
                    </div>
                    
                    <button
                      onClick={() => handleToggleVisibility(program)}
                      style={{
                        display: 'flex', alignItems: 'center', gap: '4px', padding: '6px 12px',
                        backgroundColor: program.visibility ? '#dcfce7' : '#fee2e2',
                        color: program.visibility ? '#166534' : '#991b1b',
                        border: 'none', borderRadius: '20px', cursor: 'pointer', fontSize: '12px', fontWeight: 600
                      }}
                    >
                      {program.visibility ? <Eye size={14} /> : <EyeOff size={14} />}
                    </button>

                    <button
                      onClick={() => handleEditProgram(program)}
                      style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '8px 12px', backgroundColor: '#f0f4ff', border: 'none', borderRadius: '6px', color: '#002677', cursor: 'pointer', fontSize: '13px', fontWeight: 600 }}
                    >
                      <Edit2 size={14} /> Edit
                    </button>

                    <button
                      onClick={() => handleDeleteProgram(program._id)}
                      style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '8px 12px', backgroundColor: '#fee2e2', border: 'none', borderRadius: '6px', color: '#991b1b', cursor: 'pointer', fontSize: '13px', fontWeight: 600 }}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>

                  {/* Modules Section */}
                  {isExpanded && (
                    <div style={{ padding: '24px', backgroundColor: '#f8fafc', borderTop: '1px solid #e2e8f0' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                        <h4 style={{ margin: 0, fontSize: '14px', fontWeight: 700, color: '#1e293b' }}>Modules ({modules.length})</h4>
                        <button
                          onClick={() => handleAddModule(program._id)}
                          style={{ display: 'flex', alignItems: 'center', gap: '4px', padding: '6px 12px', backgroundColor: accentColor, color: '#fff', border: 'none', borderRadius: '6px', cursor: 'pointer', fontSize: '12px', fontWeight: 600 }}
                        >
                          <Plus size={14} /> Add Module
                        </button>
                      </div>

                      {modules.length === 0 ? (
                        <div style={{ padding: '32px', textAlign: 'center', backgroundColor: '#fff', borderRadius: '8px', border: '1px dashed #cbd5e1' }}>
                          <p style={{ color: '#94a3b8', fontSize: '13px', margin: 0 }}>No modules yet. Add one to get started.</p>
                        </div>
                      ) : (
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '12px' }}>
                          {modules.map((module, mIdx) => (
                            <div key={mIdx} style={{
                              padding: '16px',
                              backgroundColor: '#fff',
                              borderRadius: '8px',
                              border: `1px solid #e2e8f0`,
                              display: 'flex',
                              justifyContent: 'space-between',
                              alignItems: 'center',
                              gap: '12px'
                            }}>
                              <div style={{ flex: 1, minWidth: 0 }}>
                                <p style={{ margin: '0 0 4px 0', fontSize: '13px', fontWeight: 600, color: '#1e293b', wordBreak: 'break-word' }}>{module}</p>
                                <p style={{ margin: 0, fontSize: '11px', color: '#94a3b8' }}>Active</p>
                              </div>
                              <button
                                onClick={() => handleEditModule(program._id, mIdx, module)}
                                style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: '32px', height: '32px', backgroundColor: '#dbeafe', border: 'none', borderRadius: '6px', color: '#0369a1', cursor: 'pointer' }}
                              >
                                <Edit2 size={14} />
                              </button>
                              <button
                                onClick={() => handleDeleteModule(program._id, module)}
                                style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: '32px', height: '32px', backgroundColor: '#fee2e2', border: 'none', borderRadius: '6px', color: '#991b1b', cursor: 'pointer' }}
                              >
                                <Trash2 size={14} />
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* Program Modal */}
        {showProgramModal && (
          <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1100 }}>
            <div style={{ backgroundColor: '#fff', padding: '32px', borderRadius: '16px', width: '440px', boxShadow: '0 25px 50px -12px rgba(0,0,0,0.15)' }}>
              <h3 style={{ margin: '0 0 24px 0', fontSize: '20px', fontWeight: 700, color: '#1e293b' }}>
                {currentProgram ? 'Edit Program' : 'Add New Program'}
              </h3>
              <form onSubmit={handleSaveProgram}>
                <div style={{ marginBottom: '20px' }}>
                  <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', fontWeight: 600, color: '#475569' }}>Title <span style={{ color: '#ef4444' }}>*</span></label>
                  <input
                    type="text"
                    value={editingProgramForm.title}
                    onChange={e => setEditingProgramForm({ ...editingProgramForm, title: e.target.value })}
                    style={{ width: '100%', padding: '12px 16px', borderRadius: '8px', border: '1px solid #e2e8f0', fontSize: '15px', boxSizing: 'border-box', outline: 'none' }}
                    placeholder="Program title"
                    required
                  />
                </div>
                <div style={{ marginBottom: '24px' }}>
                  <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', fontWeight: 600, color: '#475569' }}>Description</label>
                  <textarea
                    value={editingProgramForm.description}
                    onChange={e => setEditingProgramForm({ ...editingProgramForm, description: e.target.value })}
                    style={{ width: '100%', padding: '12px 16px', borderRadius: '8px', border: '1px solid #e2e8f0', fontSize: '15px', boxSizing: 'border-box', minHeight: '80px', outline: 'none', resize: 'vertical' }}
                    placeholder="Description"
                  />
                </div>
                <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
                  <button type="button" onClick={() => setShowProgramModal(false)} style={{ padding: '12px 20px', backgroundColor: '#f3f4f6', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 600, color: '#64748b' }}>Cancel</button>
                  <button type="submit" style={{ padding: '12px 24px', backgroundColor: '#002677', color: '#fff', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 600 }}>Save</button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Module Modal */}
        {showModuleModal && (
          <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1100 }}>
            <div style={{ backgroundColor: '#fff', padding: '32px', borderRadius: '16px', width: '440px', boxShadow: '0 25px 50px -12px rgba(0,0,0,0.15)' }}>
              <h3 style={{ margin: '0 0 24px 0', fontSize: '20px', fontWeight: 700, color: '#1e293b' }}>
                {isEditingModule ? `Edit Module` : `Add Module to ${currentProgram?.title}`}
              </h3>
              <div style={{ marginBottom: '20px' }}>
                <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', fontWeight: 600, color: '#475569' }}>Module Name <span style={{ color: '#ef4444' }}>*</span></label>
                <input
                  type="text"
                  value={currentModule.name}
                  onChange={e => setCurrentModule({ ...currentModule, name: e.target.value })}
                  style={{ width: '100%', padding: '12px 16px', borderRadius: '8px', border: '1px solid #e2e8f0', fontSize: '15px', boxSizing: 'border-box', outline: 'none' }}
                  placeholder="Module name"
                />
              </div>
              <div style={{ marginBottom: '24px' }}>
                <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', fontWeight: 600, color: '#475569' }}>Description</label>
                <textarea
                  value={currentModule.description}
                  onChange={e => setCurrentModule({ ...currentModule, description: e.target.value })}
                  style={{ width: '100%', padding: '12px 16px', borderRadius: '8px', border: '1px solid #e2e8f0', fontSize: '15px', boxSizing: 'border-box', minHeight: '60px', outline: 'none', resize: 'vertical' }}
                  placeholder="Optional description"
                />
              </div>
              <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
                <button onClick={() => { setShowModuleModal(false); setCurrentModule({ name: '', description: '' }); setEditingModuleIndex(null); setIsEditingModule(false); }} style={{ padding: '12px 20px', backgroundColor: '#f3f4f6', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 600, color: '#64748b' }}>Cancel</button>
                <button onClick={isEditingModule ? handleUpdateModule : handleSaveModule} style={{ padding: '12px 24px', backgroundColor: '#002677', color: '#fff', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 600 }}>{isEditingModule ? 'Update Module' : 'Add Module'}</button>
              </div>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
