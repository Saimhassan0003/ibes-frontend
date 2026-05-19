import React, { useState } from 'react';
import axios from 'axios';
import { X, Save } from 'lucide-react';
import { API_BASE_URL } from '../utils/api';

export default function EditApplicationModal({ app, onClose, onSave }) {
  const [formData, setFormData] = useState({
    fullName: app.fullName || '',
    gender: app.gender || '',
    contactNumber: app.contactNumber || '',
    homeAddress: app.homeAddress || '',
    occupation: app.occupation || '',
    employer: app.employer || '',
    workAddress: app.workAddress || '',
    workTelephone: app.workTelephone || '',
    workEmail: app.workEmail || '',
    approvedCentre: app.approvedCentre || '',
    ibesProgrammes: app.ibesProgrammes || '',
    ibesModules: app.ibesModules || '',
    employmentHistory: app.employmentHistory || '',
    profQualAchieved: app.profQualAchieved || '',
    profQualWorkingTowards: app.profQualWorkingTowards || '',
    teachingQualAchieved: app.teachingQualAchieved || '',
    teachingQualWorkingTowards: app.teachingQualWorkingTowards || '',
    evidenceOfTeaching: app.evidenceOfTeaching || '',
    evidenceOfResearch: app.evidenceOfResearch || '',
    professionalMembership: app.professionalMembership || ''
  });
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await axios.put(`${API_BASE_URL}/applications/${app._id}`, formData);
      onSave();
    } catch (error) {
      alert('Failed to update application');
    } finally {
      setLoading(false);
    }
  };

  const Section = ({ title, children }) => (
    <div style={{ marginBottom: '24px' }}>
      <h4 style={{ fontSize: '14px', color: '#1e293b', marginBottom: '12px', borderBottom: '1px solid #e2e8f0', paddingBottom: '8px' }}>{title}</h4>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
        {children}
      </div>
    </div>
  );

  const Input = ({ label, name, type = 'text', fullWidth }) => (
    <div style={{ gridColumn: fullWidth ? '1 / -1' : 'auto' }}>
      <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: '#475569', marginBottom: '6px' }}>{label}</label>
      {type === 'textarea' ? (
        <textarea name={name} value={formData[name]} onChange={handleChange} style={{ width: '100%', padding: '10px', border: '1px solid #cbd5e1', borderRadius: '6px', fontSize: '14px', minHeight: '80px', boxSizing: 'border-box' }} />
      ) : (
        <input type={type} name={name} value={formData[name]} onChange={handleChange} style={{ width: '100%', padding: '10px', border: '1px solid #cbd5e1', borderRadius: '6px', fontSize: '14px', boxSizing: 'border-box' }} />
      )}
    </div>
  );

  return (
    <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(15, 23, 42, 0.65)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1200, padding: '20px' }}>
      <div style={{ backgroundColor: '#fff', width: '100%', maxWidth: '800px', height: '85vh', borderRadius: '12px', display: 'flex', flexDirection: 'column', boxShadow: '0 25px 50px -12px rgba(0,0,0,0.25)' }}>
        
        {/* Header */}
        <div style={{ padding: '20px', borderBottom: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#f8fafc', borderRadius: '12px 12px 0 0' }}>
          <div>
            <h2 style={{ margin: 0, fontSize: '18px', fontWeight: 700, color: '#1e293b' }}>Edit Application</h2>
            <div style={{ fontSize: '13px', color: '#64748b' }}>{app.fullName} - {app.applicationType}</div>
          </div>
          <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748b' }}><X size={24} /></button>
        </div>

        {/* Body */}
        <div style={{ padding: '24px', overflowY: 'auto', flex: 1 }}>
          <form id="edit-app-form" onSubmit={handleSubmit}>
            <Section title="Personal Details">
              <Input label="Full Name" name="fullName" />
              <div style={{ gridColumn: 'auto' }}>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: '#475569', marginBottom: '6px' }}>Gender</label>
                <select name="gender" value={formData.gender} onChange={handleChange} style={{ width: '100%', padding: '10px', border: '1px solid #cbd5e1', borderRadius: '6px', fontSize: '14px', boxSizing: 'border-box' }}>
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                </select>
              </div>
              <Input label="Contact Number" name="contactNumber" />
              <Input label="Home Address" name="homeAddress" fullWidth />
            </Section>

            <Section title="Employment & Work Details">
              <Input label="Occupation" name="occupation" />
              <Input label="Employer" name="employer" />
              <Input label="Work Telephone" name="workTelephone" />
              <Input label="Work Email" name="workEmail" />
              <Input label="Work Address" name="workAddress" fullWidth />
              <Input label="Approved Centre" name="approvedCentre" fullWidth />
            </Section>

            <Section title="Module Information">
              <Input label="IBES Programme(s)" name="ibesProgrammes" fullWidth />
              <Input label="IBES Module(s)" name="ibesModules" fullWidth />
            </Section>

            <Section title="Experience & Qualifications">
              <Input label="Employment History" name="employmentHistory" type="textarea" fullWidth />
              <Input label="Professional Qualifications" name="profQualAchieved" type="textarea" fullWidth />
              <Input label="Qualifications Working Towards" name="profQualWorkingTowards" type="textarea" fullWidth />
              <Input label="Teaching Qualifications Achieved" name="teachingQualAchieved" type="textarea" fullWidth />
              <Input label="Teaching Qualifications Working Towards" name="teachingQualWorkingTowards" type="textarea" fullWidth />
              <Input label="Evidence of Teaching" name="evidenceOfTeaching" type="textarea" fullWidth />
              <Input label="Evidence of Research" name="evidenceOfResearch" type="textarea" fullWidth />
              <Input label="Professional Membership" name="professionalMembership" type="textarea" fullWidth />
            </Section>
          </form>
        </div>

        {/* Footer */}
        <div style={{ padding: '20px', borderTop: '1px solid #e2e8f0', display: 'flex', justifyContent: 'flex-end', gap: '12px', backgroundColor: '#f8fafc', borderRadius: '0 0 12px 12px' }}>
          <button type="button" onClick={onClose} style={{ padding: '10px 16px', backgroundColor: '#fff', border: '1px solid #cbd5e1', borderRadius: '8px', color: '#475569', fontWeight: 600, cursor: 'pointer' }}>Cancel</button>
          <button type="submit" form="edit-app-form" disabled={loading} style={{ padding: '10px 24px', backgroundColor: '#3b82f6', border: 'none', borderRadius: '8px', color: '#fff', fontWeight: 600, cursor: loading ? 'wait' : 'pointer', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Save size={18} /> {loading ? 'Saving...' : 'Save Changes'}
          </button>
        </div>

      </div>
    </div>
  );
}
