import React from 'react';
import { FileText, Download, User } from 'lucide-react';
import { API_BASE_URL, ROOT_URL } from '../utils/api';

export default function ApplicationDetailsModal({ app, onClose, actions, headerChildren }) {
  if (!app) return null;

  const renderFileLink = (filePath, label) => {
    if (!filePath) return <span style={{ color: '#94a3b8', fontSize: '13px' }}>Not provided</span>;
    // Format paths from backend to be clickable links
    const url = filePath.startsWith('http') ? filePath : `${ROOT_URL}/${filePath.replace(/\\/g, '/')}`;
    const filename = filePath.split('/').pop().split('\\').pop();
    return (
      <a href={url} target="_blank" rel="noopener noreferrer" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', color: '#3b82f6', textDecoration: 'none', fontSize: '13px', backgroundColor: '#eff6ff', padding: '4px 8px', borderRadius: '4px', border: '1px solid #bfdbfe' }}>
        <Download size={14} /> {label || filename}
      </a>
    );
  };

  const renderFilesList = (filesArray, labelPrefix) => {
    if (!filesArray || filesArray.length === 0) return <span style={{ color: '#94a3b8', fontSize: '13px' }}>Not provided</span>;
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
        {filesArray.map((path, idx) => renderFileLink(path, `${labelPrefix} ${idx + 1}`))}
      </div>
    );
  };

  const Section = ({ title, children }) => (
    <section style={{ marginBottom: '24px' }}>
      <h4 style={{ fontSize: '13px', textTransform: 'uppercase', color: '#94a3b8', letterSpacing: '0.5px', marginBottom: '16px', borderBottom: '1px solid #f1f5f9', paddingBottom: '8px' }}>{title}</h4>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
        {children}
      </div>
    </section>
  );

  const Field = ({ label, value, fullWidth }) => (
    <div style={{ gridColumn: fullWidth ? '1 / -1' : 'auto' }}>
      <p style={{ margin: '0 0 4px 0', fontSize: '12px', color: '#64748b', fontWeight: 600 }}>{label}</p>
      <div style={{ fontSize: '14px', color: '#1e293b', backgroundColor: '#f8fafc', padding: '10px 12px', borderRadius: '6px', border: '1px solid #e2e8f0', minHeight: '42px', whiteSpace: 'pre-wrap' }}>
        {value || <span style={{ color: '#cbd5e1', fontStyle: 'italic' }}>Empty</span>}
      </div>
    </div>
  );

  return (
    <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(15, 23, 42, 0.65)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '20px', backdropFilter: 'blur(4px)' }}>
      <div style={{ backgroundColor: '#fff', width: '100%', maxWidth: '900px', height: '90vh', borderRadius: '12px', display: 'flex', flexDirection: 'column', overflow: 'hidden', boxShadow: '0 25px 50px -12px rgba(0,0,0,0.25)' }}>
        
        {/* Header */}
        <div style={{ padding: '20px 32px', borderBottom: '1px solid #f1f5f9', display: 'flex', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#f8fafc' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <div style={{ backgroundColor: '#673ab7', padding: '10px', borderRadius: '10px', color: '#fff' }}>
              <FileText size={20} />
            </div>
            <div>
              <h2 style={{ margin: 0, fontSize: '18px', fontWeight: 700, color: '#1e293b' }}>Application Record</h2>
              <div style={{ fontSize: '12px', color: '#64748b', marginTop: '4px' }}>Submitted on {new Date(app.submissionDate || app._id.getTimestamp?.() || Date.now()).toLocaleDateString()}</div>
            </div>
          </div>
          <button 
            onClick={onClose} 
            style={{ background: '#e2e8f0', border: 'none', width: '30px', height: '30px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: '#475569', fontSize: '18px', fontWeight: 'bold' }}
            title="Close"
          >
            ×
          </button>
        </div>
        
        {/* Body Content */}
        <div style={{ padding: '32px', overflowY: 'auto', flex: 1, backgroundColor: '#fff' }}>
          
          <div style={{ display: 'flex', alignItems: 'center', gap: '20px', marginBottom: '32px', backgroundColor: '#faf0ff', padding: '20px', borderRadius: '8px', border: '1px solid #f0d4ff' }}>
             {app.profilePicture ? (
               <img src={app.profilePicture.startsWith('http') ? app.profilePicture : `${ROOT_URL}/${app.profilePicture.replace(/\\/g, '/')}`} alt="Profile" style={{ width: '80px', height: '80px', borderRadius: '50%', objectFit: 'cover', border: '2px solid #fff', boxShadow: '0 4px 6px rgba(0,0,0,0.1)' }} />
             ) : (
               <div style={{ width: '80px', height: '80px', borderRadius: '50%', backgroundColor: '#673ab7', color: '#fff', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                 <User size={32} />
               </div>
             )}
             <div>
               <h3 style={{ margin: '0 0 4px 0', fontSize: '20px', color: '#4c1d95' }}>{app.fullName}</h3>
               <div style={{ color: '#6b21a8', fontSize: '14px' }}>{app.occupation} at {app.employer}</div>
               <div style={{ display: 'inline-block', marginTop: '8px', padding: '4px 10px', backgroundColor: '#673ab7', color: '#fff', fontSize: '12px', borderRadius: '12px', fontWeight: 600 }}>Status: {app.status || 'New'}</div>
             </div>
          </div>

          <Section title="Personal Details">
            <Field label="Full Name" value={app.fullName} />
            <Field label="Gender" value={app.gender} />
            <Field label="Contact Number" value={app.contactNumber} />
            <Field label="Home Address" value={app.homeAddress} fullWidth />
          </Section>

          <Section title="Employment & Work Details">
            <Field label="Occupation / Job Title" value={app.occupation} />
            <Field label="Employer" value={app.employer} />
            <Field label="Work Telephone" value={app.workTelephone} />
            <Field label="Work E-mail" value={app.workEmail} />
            <Field label="Work Address" value={app.workAddress} fullWidth />
            <Field label="Approved Centre" value={app.approvedCentre} fullWidth />
          </Section>

          <Section title="Module Information">
            <Field label="IBES Programme(s)" value={app.ibesProgrammes} />
            <Field label="IBES Module(s)" value={app.ibesModules} />
          </Section>

          <Section title="Experience & Qualifications">
            <Field label="Employment History" value={app.employmentHistory} fullWidth />
            <Field label="Professional Qualifications" value={app.profQualAchieved} fullWidth />
            <Field label="Qualifications Working Towards" value={app.profQualWorkingTowards} fullWidth />
            <Field label="Teaching Qualifications Achieved" value={app.teachingQualAchieved} fullWidth />
            <Field label="Teaching Qualifications Working Towards" value={app.teachingQualWorkingTowards} fullWidth />
            <Field label="Evidence of Teaching" value={app.evidenceOfTeaching} fullWidth />
            <Field label="Evidence of Research" value={app.evidenceOfResearch} fullWidth />
            <Field label="Professional Membership" value={app.professionalMembership} fullWidth />
          </Section>

          <Section title="Uploaded Documents">
            <div style={{ gridColumn: '1 / -1', display: 'flex', flexDirection: 'column', gap: '16px' }}>
               <div>
                 <p style={{ margin: '0 0 6px 0', fontSize: '12px', color: '#64748b', fontWeight: 600 }}>Resume / CV</p>
                 {renderFilesList(app.resumeCv, 'Resume')}
               </div>
               <div>
                 <p style={{ margin: '0 0 6px 0', fontSize: '12px', color: '#64748b', fontWeight: 600 }}>ID / Passport Copies</p>
                 {renderFilesList(app.idPassport, 'ID_Copy')}
               </div>
               <div>
                 <p style={{ margin: '0 0 6px 0', fontSize: '12px', color: '#64748b', fontWeight: 600 }}>Certified Certificates</p>
                 {renderFilesList(app.certifiedCertificates, 'Certificate')}
               </div>
               <div>
                 <p style={{ margin: '0 0 6px 0', fontSize: '12px', color: '#64748b', fontWeight: 600 }}>Certified Transcripts</p>
                 {renderFilesList(app.certifiedTranscripts, 'Transcript')}
               </div>
            </div>
          </Section>

          {app.applicantSignature && (
            <div style={{ marginTop: '32px', padding: '24px', backgroundColor: '#f9fafb', borderRadius: '8px', border: '1px solid #e2e8f0', textAlign: 'center' }}>
              <h4 style={{ fontSize: '14px', color: '#64748b', marginBottom: '16px', fontWeight: 600 }}>Applicant E-Signature</h4>
              <div style={{ display: 'inline-block', backgroundColor: '#fff', border: '1px dashed #cbd5e1', padding: '16px', borderRadius: '8px' }}>
                <img src={app.applicantSignature} alt="Applicant Signature" style={{ maxHeight: '120px', maxWidth: '100%' }} />
              </div>
            </div>
          )}

          {headerChildren}

        </div>
        
        {/* Action Buttons */}
        {actions && (
          <div style={{ padding: '20px 32px', borderTop: '1px solid #e2e8f0', backgroundColor: '#f8fafc', display: 'flex', justifyContent: 'flex-end', gap: '16px' }}>
            {actions}
          </div>
        )}
      </div>
    </div>
  );
}
