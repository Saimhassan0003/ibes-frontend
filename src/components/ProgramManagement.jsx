import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Plus, Edit2, Trash2, Eye, EyeOff } from 'lucide-react';
import { API_BASE_URL } from '../utils/api';

export default function ProgramManagement() {
  const [programs, setPrograms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [currentProgram, setCurrentProgram] = useState({ title: '', description: '', visibility: true });
  
  useEffect(() => {
    fetchPrograms();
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

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      if (currentProgram._id) {
        await axios.put(`${API_BASE_URL}/programs/${currentProgram._id}`, currentProgram);
      } else {
        await axios.post(`${API_BASE_URL}/programs`, currentProgram);
      }
      setShowModal(false);
      fetchPrograms();
    } catch (error) {
      alert('Error saving program');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this program?')) {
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

  return (
    <div style={{ backgroundColor: '#fff', borderRadius: '12px', boxShadow: '0 4px 12px rgba(0,0,0,0.05)', padding: '32px', border: '1px solid #f0f0f0' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <h3 style={{ margin: 0, fontSize: '20px', fontWeight: 700, color: '#1e293b' }}>Manage Programs</h3>
        <button 
          onClick={() => { setCurrentProgram({ title: '', description: '', visibility: true }); setShowModal(true); }}
          style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 16px', backgroundColor: '#673ab7', color: '#fff', border: 'none', borderRadius: '6px', fontWeight: 600, cursor: 'pointer' }}
        >
          <Plus size={18} /> Add Program
        </button>
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', padding: '40px', color: '#666' }}>Loading programs...</div>
      ) : programs.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '40px', color: '#64748b', backgroundColor: '#f9fafb', borderRadius: '8px' }}>
          No programs found.
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {programs.map(p => (
            <div key={p._id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px', border: '1px solid #e2e8f0', borderRadius: '8px' }}>
              <div>
                <div style={{ fontSize: '16px', fontWeight: 600, color: '#1e293b', marginBottom: '4px' }}>{p.title}</div>
                <div style={{ fontSize: '13px', color: '#64748b' }}>{p.description || 'No description provided'}</div>
              </div>
              <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                <button 
                  onClick={() => toggleVisibility(p._id, p.visibility)}
                  style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '6px 12px', backgroundColor: p.visibility ? '#dcfce7' : '#fee2e2', color: p.visibility ? '#166534' : '#991b1b', border: 'none', borderRadius: '4px', cursor: 'pointer', fontSize: '12px', fontWeight: 600 }}
                >
                  {p.visibility ? <Eye size={14} /> : <EyeOff size={14} />}
                  {p.visibility ? 'Visible' : 'Hidden'}
                </button>
                <button onClick={() => { setCurrentProgram(p); setShowModal(true); }} style={{ padding: '6px', background: 'none', border: 'none', color: '#3b82f6', cursor: 'pointer' }}><Edit2 size={18} /></button>
                <button onClick={() => handleDelete(p._id)} style={{ padding: '6px', background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer' }}><Trash2 size={18} /></button>
              </div>
            </div>
          ))}
        </div>
      )}

      {showModal && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1100 }}>
          <div style={{ backgroundColor: '#fff', padding: '32px', borderRadius: '12px', width: '400px', boxShadow: '0 20px 25px -5px rgba(0,0,0,0.1)' }}>
            <h3 style={{ margin: '0 0 20px 0', fontSize: '18px', fontWeight: 700 }}>{currentProgram._id ? 'Edit Program' : 'New Program'}</h3>
            <form onSubmit={handleSave}>
              <div style={{ marginBottom: '16px' }}>
                <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', fontWeight: 600 }}>Title *</label>
                <input 
                  type="text" 
                  value={currentProgram.title} 
                  onChange={e => setCurrentProgram({ ...currentProgram, title: e.target.value })} 
                  style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #ddd', boxSizing: 'border-box' }}
                  required
                />
              </div>
              <div style={{ marginBottom: '24px' }}>
                <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', fontWeight: 600 }}>Description</label>
                <textarea 
                  value={currentProgram.description} 
                  onChange={e => setCurrentProgram({ ...currentProgram, description: e.target.value })} 
                  style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #ddd', boxSizing: 'border-box', minHeight: '80px' }}
                />
              </div>
              <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
                <button type="button" onClick={() => setShowModal(false)} style={{ padding: '10px 16px', backgroundColor: '#f3f4f6', border: 'none', borderRadius: '6px', cursor: 'pointer' }}>Cancel</button>
                <button type="submit" style={{ padding: '10px 16px', backgroundColor: '#673ab7', color: '#fff', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 600 }}>Save Program</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
