import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { UserPlus, Mail, Lock, User, Phone, BookOpen, CheckCircle2, Copy, ChevronLeft, Eye, EyeOff } from 'lucide-react';
import DashboardLayout from '../components/DashboardLayout';
import { API_BASE_URL } from '../utils/api';

export default function RegisterLeader() {
  const navigate = useNavigate();
  const [programs, setPrograms] = useState([]);
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [registeredData, setRegisteredData] = useState(null);
  const [copied, setCopied] = useState('');
  const [leaders, setLeaders] = useState([]);

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    phone: '',
    assignedProgram: ''
  });

  const fetchLeaders = async () => {
    try {
      const res = await axios.get(`${API_BASE_URL}/users/leaders`);
      setLeaders(res.data);
    } catch (error) {
      console.error('Failed to fetch leaders:', error);
    }
  };

  useEffect(() => {
    const userJson = localStorage.getItem('user');
    if (!userJson) { navigate('/login'); return; }
    const user = JSON.parse(userJson);
    if (user.role !== 'Admin') { navigate('/login'); return; }

    const fetchPrograms = async () => {
      try {
        const res = await axios.get(`${API_BASE_URL}/programs`);
        setPrograms(res.data);
      } catch (error) {
        console.error('Failed to fetch programs:', error);
      }
    };
    fetchPrograms();
    fetchLeaders();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const generatePassword = () => {
    const chars = 'ABCDEFGHJKMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789!@#$';
    let pass = '';
    for (let i = 0; i < 12; i++) pass += chars.charAt(Math.floor(Math.random() * chars.length));
    setFormData(prev => ({ ...prev, password: pass }));
    setShowPassword(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name || !formData.email || !formData.password) {
      return alert('Please fill in Name, Email, and Password.');
    }
    setLoading(true);
    try {
      const res = await axios.post(`${API_BASE_URL}/auth/register-leader`, formData);
      setRegisteredData({ ...formData });
      setSubmitted(true);
      fetchLeaders();
    } catch (error) {
      const msg = error.response?.data?.error || 'Registration failed.';
      alert(`Error: ${msg}`);
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = (text, label) => {
    navigator.clipboard.writeText(text);
    setCopied(label);
    setTimeout(() => setCopied(''), 2000);
  };

  const styles = {
    fieldGroup: { display: 'flex', flexDirection: 'column', gap: '8px' },
    label: { fontSize: '14px', fontWeight: 600, color: '#475569' },
    required: { color: '#ef4444', marginLeft: '4px' },
    input: { padding: '12px 16px', border: '1px solid #e2e8f0', borderRadius: '8px', fontSize: '15px', outline: 'none', backgroundColor: '#fcfdfe', transition: 'border-color 0.2s', boxSizing: 'border-box' },
  };

  const renderLeadersTable = () => (
    <div style={{ marginTop: '40px', backgroundColor: '#fff', borderRadius: '16px', boxShadow: '0 4px 24px rgba(0,0,0,0.06)', padding: '32px', border: '1px solid #f0f0f0' }}>
      <h3 style={{ margin: '0 0 24px 0', fontSize: '18px', fontWeight: 700, color: '#1e293b' }}>Registered Programme Leaders</h3>
      <div style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '14px' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid #e2e8f0', color: '#64748b' }}>
              <th style={{ padding: '12px 16px', fontWeight: 600 }}>Name</th>
              <th style={{ padding: '12px 16px', fontWeight: 600 }}>Email</th>
              <th style={{ padding: '12px 16px', fontWeight: 600 }}>Assigned Programme</th>
              <th style={{ padding: '12px 16px', fontWeight: 600 }}>Status</th>
              <th style={{ padding: '12px 16px', fontWeight: 600 }}>Created Date</th>
            </tr>
          </thead>
          <tbody>
            {leaders.length === 0 ? (
              <tr>
                <td colSpan="5" style={{ padding: '24px', textAlign: 'center', color: '#94a3b8' }}>No Programme Leaders registered yet.</td>
              </tr>
            ) : (
              leaders.map(leader => (
                <tr key={leader._id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                  <td style={{ padding: '16px', fontWeight: 500, color: '#1e293b' }}>{leader.name}</td>
                  <td style={{ padding: '16px', color: '#475569' }}>{leader.email}</td>
                  <td style={{ padding: '16px', color: '#475569' }}>{leader.assignedProgram || <span style={{color: '#94a3b8', fontStyle: 'italic'}}>Unassigned</span>}</td>
                  <td style={{ padding: '16px' }}>
                    <span style={{ backgroundColor: '#dcfce7', color: '#166534', padding: '4px 8px', borderRadius: '4px', fontSize: '12px', fontWeight: 600 }}>Active</span>
                  </td>
                  <td style={{ padding: '16px', color: '#475569' }}>{new Date(leader.createdAt).toLocaleDateString()}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );

  if (submitted && registeredData) {
    return (
      <DashboardLayout title="Register Programme Leader">
        <div style={{ maxWidth: '700px', margin: '0 auto' }}>
          <div style={{ backgroundColor: '#fff', borderRadius: '16px', boxShadow: '0 4px 24px rgba(0,0,0,0.06)', overflow: 'hidden', border: '1px solid #f0f0f0' }}>
            {/* Success Header */}
            <div style={{ backgroundColor: '#ecfdf5', padding: '40px', textAlign: 'center', borderBottom: '1px solid #d1fae5' }}>
              <div style={{ width: '64px', height: '64px', borderRadius: '50%', backgroundColor: '#10b981', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px' }}>
                <CheckCircle2 size={32} color="#fff" />
              </div>
              <h2 style={{ margin: '0 0 8px 0', fontSize: '22px', fontWeight: 700, color: '#065f46' }}>Programme Leader Registered!</h2>
              <p style={{ margin: 0, fontSize: '14px', color: '#047857' }}>Account created and credentials email sent successfully.</p>
            </div>

            {/* Credentials Card */}
            <div style={{ padding: '32px' }}>
              <div style={{ backgroundColor: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '24px', marginBottom: '24px' }}>
                <h4 style={{ margin: '0 0 20px 0', fontSize: '15px', fontWeight: 700, color: '#1e293b', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Login Credentials</h4>
                
                {[
                  { label: 'Name', value: registeredData.name, key: 'name' },
                  { label: 'Email', value: registeredData.email, key: 'email' },
                  { label: 'Password', value: registeredData.password, key: 'password' },
                  { label: 'Program', value: registeredData.assignedProgram || 'None assigned', key: 'program' }
                ].map(item => (
                  <div key={item.key} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 0', borderBottom: '1px solid #f1f5f9' }}>
                    <div>
                      <div style={{ fontSize: '12px', color: '#64748b', fontWeight: 600, textTransform: 'uppercase', marginBottom: '2px' }}>{item.label}</div>
                      <div style={{ fontSize: '15px', color: '#1e293b', fontFamily: item.key === 'password' ? 'monospace' : 'inherit', fontWeight: 600 }}>{item.value}</div>
                    </div>
                    <button 
                      onClick={() => copyToClipboard(item.value, item.key)}
                      style={{ background: 'none', border: '1px solid #e2e8f0', borderRadius: '6px', padding: '6px 10px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12px', color: copied === item.key ? '#10b981' : '#64748b', fontWeight: 600 }}
                    >
                      <Copy size={12} /> {copied === item.key ? 'Copied!' : 'Copy'}
                    </button>
                  </div>
                ))}
              </div>

              <div style={{ backgroundColor: '#f0f9ff', padding: '16px', borderRadius: '8px', border: '1px solid #bae6fd', display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '24px' }}>
                <div style={{ fontSize: '24px' }}>📧</div>
                <div style={{ fontSize: '13px', color: '#0369a1', lineHeight: 1.5 }}>
                  An email with login credentials has been sent to <strong>{registeredData.email}</strong>. The Programme Leader can now log in using these details.
                </div>
              </div>

              <div style={{ display: 'flex', gap: '12px' }}>
                <button 
                  onClick={() => {
                    setSubmitted(false);
                    setRegisteredData(null);
                    setFormData({ name: '', email: '', password: '', phone: '', assignedProgram: '' });
                  }}
                  style={{ flex: 1, backgroundColor: '#002677', color: '#fff', border: 'none', padding: '14px', borderRadius: '8px', fontWeight: 600, cursor: 'pointer', fontSize: '14px' }}
                >
                  Register Another Leader
                </button>
                <button 
                  onClick={() => navigate('/admin')}
                  style={{ flex: 1, backgroundColor: '#fff', color: '#1e293b', border: '1px solid #e2e8f0', padding: '14px', borderRadius: '8px', fontWeight: 600, cursor: 'pointer', fontSize: '14px' }}
                >
                  Back to Dashboard
                </button>
              </div>
            </div>
          </div>
          {renderLeadersTable()}
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout title="Register Programme Leader">
      <div style={{ maxWidth: '800px', margin: '0 auto' }}>
        <div style={{ marginBottom: '32px' }}>
          <button onClick={() => navigate('/admin')} style={{ background: 'none', border: 'none', display: 'flex', alignItems: 'center', gap: '8px', color: '#64748b', cursor: 'pointer', fontSize: '14px', fontWeight: 500, padding: 0, marginBottom: '16px' }}>
            <ChevronLeft size={18} /> Back to Dashboard
          </button>
          <h2 style={{ margin: '0 0 8px 0', fontSize: '24px', fontWeight: 700, color: '#1e293b' }}>Register New Programme Leader</h2>
          <p style={{ margin: 0, fontSize: '14px', color: '#64748b' }}>Create an account for a Programme Leader. Login credentials will be emailed automatically.</p>
        </div>

        <div style={{ backgroundColor: '#fff', borderRadius: '16px', boxShadow: '0 4px 24px rgba(0,0,0,0.06)', padding: '40px', border: '1px solid #f0f0f0' }}>
          <form onSubmit={handleSubmit}>
            {/* Personal Info Section */}
            <div style={{ backgroundColor: '#f8fafc', padding: '12px 20px', borderRadius: '6px', fontWeight: 600, color: '#64748b', fontSize: '14px', marginBottom: '24px', borderLeft: '4px solid #002677' }}>
              Personal Information
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px', marginBottom: '32px' }}>
              <div style={styles.fieldGroup}>
                <label style={styles.label}>Full Name <span style={styles.required}>*</span></label>
                <div style={{ position: 'relative' }}>
                  <User size={18} style={{ position: 'absolute', left: '14px', top: '13px', color: '#94a3b8' }} />
                  <input style={{ ...styles.input, paddingLeft: '42px', width: '100%' }} type="text" name="name" value={formData.name} onChange={handleChange} placeholder="e.g. Dr. John Smith" required />
                </div>
              </div>
              <div style={styles.fieldGroup}>
                <label style={styles.label}>Email Address <span style={styles.required}>*</span></label>
                <div style={{ position: 'relative' }}>
                  <Mail size={18} style={{ position: 'absolute', left: '14px', top: '13px', color: '#94a3b8' }} />
                  <input style={{ ...styles.input, paddingLeft: '42px', width: '100%' }} type="email" name="email" value={formData.email} onChange={handleChange} placeholder="leader@ibes.edu" required />
                </div>
              </div>
              <div style={styles.fieldGroup}>
                <label style={styles.label}>Phone Number</label>
                <div style={{ position: 'relative' }}>
                  <Phone size={18} style={{ position: 'absolute', left: '14px', top: '13px', color: '#94a3b8' }} />
                  <input style={{ ...styles.input, paddingLeft: '42px', width: '100%' }} type="text" name="phone" value={formData.phone} onChange={handleChange} placeholder="+44 7700 900000" />
                </div>
              </div>
              <div style={styles.fieldGroup}>
                <label style={styles.label}>Password <span style={styles.required}>*</span></label>
                <div style={{ position: 'relative' }}>
                  <Lock size={18} style={{ position: 'absolute', left: '14px', top: '13px', color: '#94a3b8' }} />
                  <input style={{ ...styles.input, paddingLeft: '42px', paddingRight: '100px', width: '100%' }} type={showPassword ? 'text' : 'password'} name="password" value={formData.password} onChange={handleChange} placeholder="Set a password" required />
                  <div style={{ position: 'absolute', right: '8px', top: '6px', display: 'flex', gap: '4px' }}>
                    <button type="button" onClick={() => setShowPassword(!showPassword)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#94a3b8', padding: '4px' }}>
                      {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                    <button type="button" onClick={generatePassword} style={{ backgroundColor: '#f1f5f9', border: '1px solid #e2e8f0', borderRadius: '4px', padding: '4px 8px', fontSize: '11px', fontWeight: 600, color: '#64748b', cursor: 'pointer' }}>
                      Generate
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Program Assignment Section */}
            <div style={{ backgroundColor: '#f8fafc', padding: '12px 20px', borderRadius: '6px', fontWeight: 600, color: '#64748b', fontSize: '14px', marginBottom: '24px', borderLeft: '4px solid #7c3aed' }}>
              Program Assignment
            </div>
            <div style={{ marginBottom: '32px' }}>
              <div style={styles.fieldGroup}>
                <label style={styles.label}>Assign to Programme</label>
                <div style={{ position: 'relative' }}>
                  <BookOpen size={18} style={{ position: 'absolute', left: '14px', top: '13px', color: '#94a3b8' }} />
                  <select style={{ ...styles.input, paddingLeft: '42px', width: '100%', appearance: 'auto' }} name="assignedProgram" value={formData.assignedProgram} onChange={handleChange}>
                    <option value="">-- Select a Programme (Optional) --</option>
                    {programs.map(p => (
                      <option key={p._id} value={p.title}>{p.title}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* Info Box */}
            <div style={{ backgroundColor: '#fffbeb', padding: '16px 20px', borderRadius: '8px', border: '1px solid #fde68a', marginBottom: '32px', display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
              <div style={{ fontSize: '20px', flexShrink: 0, marginTop: '2px' }}>ℹ️</div>
              <div style={{ fontSize: '13px', color: '#92400e', lineHeight: 1.6 }}>
                Upon registration, an email will be sent automatically to the Programme Leader with their login credentials (email + password). They can then log in at <strong>/login</strong> and access their Leader Dashboard.
              </div>
            </div>

            {/* Submit */}
            <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
              <button type="button" onClick={() => navigate('/admin')} style={{ padding: '14px 28px', backgroundColor: '#fff', color: '#64748b', border: '1px solid #e2e8f0', borderRadius: '8px', fontWeight: 600, cursor: 'pointer', fontSize: '14px' }}>
                Cancel
              </button>
              <button type="submit" disabled={loading} style={{ padding: '14px 32px', backgroundColor: '#002677', color: '#fff', border: 'none', borderRadius: '8px', fontWeight: 600, cursor: loading ? 'wait' : 'pointer', fontSize: '14px', display: 'flex', alignItems: 'center', gap: '8px', opacity: loading ? 0.7 : 1 }}>
                <UserPlus size={18} />
                {loading ? 'Registering...' : 'Register Programme Leader'}
              </button>
            </div>
          </form>
        </div>
        {renderLeadersTable()}
      </div>
    </DashboardLayout>
  );
}
