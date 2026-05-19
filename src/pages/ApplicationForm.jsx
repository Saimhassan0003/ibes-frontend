import React, { useState, useRef, useEffect } from 'react';
import axios from 'axios';
import { Upload, CheckCircle2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import SignatureCanvas from 'react-signature-canvas';
import { API_BASE_URL } from '../utils/api';

const DEFAULT_FORM_HEADING = 'Application for the Appointment of Approved Centre Tutor / Centre Supervisor';

export default function ApplicationForm({ 
  formHeading = DEFAULT_FORM_HEADING, 
  applicationType = 'Centre Tutor',
  submissionEndpoint = '/applications'
}) {
  const navigate = useNavigate();
  const sigPad = useRef({});
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [programs, setPrograms] = useState([]);

  // Module mapping based on programs
  const modulesByProgram = {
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

  const getModulesByProgram = (programName) => {
    return modulesByProgram[programName] || [
      'Programming Languages (Bridging Module)',
      'Applied Project',
      'Database Programming',
      'Other'
    ];
  };

  useEffect(() => {
    const fetchPrograms = async () => {
      try {
        const res = await axios.get(`${API_BASE_URL}/programs`);
        setPrograms(res.data.filter(p => p.visibility !== false));
      } catch (error) {
        console.error('Failed to fetch programs:', error);
      }
    };
    fetchPrograms();
  }, []);
  const [formData, setFormData] = useState({
    fullName: '',
    gender: '',
    homeAddress: '',
    contactNumber: '',
    occupation: '',
    employer: '',
    workAddress: '',
    workTelephone: '',
    workEmail: '',
    approvedCentre: '',
    ibesProgrammes: '',
    ibesModules: '',
    employmentHistory: '',
    profQualAchieved: '',
    profQualWorkingTowards: '',
    teachingQualAchieved: '',
    teachingQualWorkingTowards: '',
    evidenceOfTeaching: '',
    evidenceOfResearch: '',
    professionalMembership: '',
    dob: '',
    applicationType: applicationType,
    certifiedTrue: false
  });
  
  const [files, setFiles] = useState({
    profilePicture: null,
    resumeCv: applicationType === 'Module Leader' ? null : [],
    idPassport: applicationType === 'Module Leader' ? null : [],
    certifiedCertificates: [],
    certifiedTranscripts: []
  });

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
      // Reset modules when program changes
      ...(name === 'ibesProgrammes' && { ibesModules: '' })
    }));
  };

  const handleFileChange = (e) => {
    const { name, files: selectedFiles, multiple } = e.target;
    if (multiple) {
      setFiles(prev => ({ ...prev, [name]: Array.from(selectedFiles) }));
    } else {
      setFiles(prev => ({ ...prev, [name]: selectedFiles[0] }));
    }
  };

  const handleSubmit = async (e) => {
    if (e) e.preventDefault();
    
    // --- Step 1 Validation ---
    if (currentPage === 1) {
      const step1Fields = [
        { key: 'fullName', label: 'Full Name' },
        { key: 'gender', label: 'Gender' },
        { key: 'contactNumber', label: 'Contact Number' },
        { key: 'homeAddress', label: 'Home Address' }
      ];
      
      // Add dob for Module Leader only
      if (applicationType === 'Module Leader') {
        step1Fields.push({ key: 'dob', label: 'Date of Birth' });
      }
      
      for (const field of step1Fields) {
        if (!formData[field.key]) return alert(`Please fill out ${field.label}`);
      }
      if (!files.profilePicture) return alert('Please upload a Profile Picture');
      
      // Check ID/Passport based on type (single vs multiple)
      const idPassportCheck = applicationType === 'Module Leader' 
        ? !files.idPassport 
        : !files.idPassport || files.idPassport.length === 0;
      if (idPassportCheck) return alert('Please upload your ID/Passport');

      setCurrentPage(2);
      window.scrollTo(0, 0);
      return;
    }

    // --- Step 2 Validation ---
    if (currentPage === 2) {
      const step2Fields = [
        { key: 'occupation', label: 'Occupation' },
        { key: 'employer', label: 'Employer' },
        { key: 'workAddress', label: 'Work Address' },
        { key: 'workTelephone', label: 'Work Telephone' },
        { key: 'workEmail', label: 'Work Email' },
        { key: 'approvedCentre', label: 'Approved Centre' },
        { key: 'ibesProgrammes', label: 'IBES Programmes' },
        { key: 'ibesModules', label: 'IBES Modules' },
        { key: 'employmentHistory', label: 'Employment History' }
      ];
      for (const field of step2Fields) {
        if (!formData[field.key]) return alert(`Please fill out ${field.label}`);
      }
      
      // Check Resume/CV based on type (single vs multiple)
      const resumeCheck = applicationType === 'Module Leader' 
        ? !files.resumeCv 
        : !files.resumeCv || files.resumeCv.length === 0;
      if (resumeCheck) return alert('Please upload your Resume/CV');

      setCurrentPage(3);
      window.scrollTo(0, 0);
      return;
    }

    // --- Step 3 Validation & Final Submission ---
    const step3Fields = [
      { key: 'profQualAchieved', label: 'Professional Qualifications Achieved' },
      { key: 'profQualWorkingTowards', label: 'Professional Qualifications Working Towards' },
      { key: 'teachingQualAchieved', label: 'Teaching Qualifications Achieved' },
      { key: 'teachingQualWorkingTowards', label: 'Teaching Qualifications Working Towards' },
      { key: 'evidenceOfTeaching', label: 'Evidence of Teaching' },
      { key: 'evidenceOfResearch', label: 'Evidence of Research' },
      { key: 'professionalMembership', label: 'Professional Membership' }
    ];
    for (const field of step3Fields) {
      if (!formData[field.key]) return alert(`Please fill out ${field.label}`);
    }

    if (!files.certifiedCertificates || files.certifiedCertificates.length === 0) return alert('Please upload your Certified Certificates');
    if (!files.certifiedTranscripts || files.certifiedTranscripts.length === 0) return alert('Please upload your Certified Transcripts');

    if (!formData.certifiedTrue) {
      return alert('Please check the certification box to proceed.');
    }

    if (!sigPad.current || sigPad.current.isEmpty()) {
      return alert('Please provide your signature.');
    }

    setLoading(true);
    const data = new FormData();
    
    // Append Text Data
    Object.keys(formData).forEach(key => {
      if (key !== 'applicationType') {
        data.append(key, formData[key]);
      }
    });

    // Set Application Type accurately
    data.set('applicationType', applicationType);

    // Append Files
    Object.keys(files).forEach(key => {
      if (Array.isArray(files[key])) {
        files[key].forEach(file => data.append(key, file));
      } else if (files[key]) {
        data.append(key, files[key]);
      }
    });

    // Append Signature
    const signatureDataUrl = sigPad.current.getCanvas().toDataURL('image/png');
    data.append('applicantSignature', signatureDataUrl);

    try {
      const response = await axios.post(`${API_BASE_URL}${submissionEndpoint}`, data);
      setSubmitted(true);
    } catch (error) {
      console.error('Submission failed:', error);
      const errorMsg = error.response?.data?.details || error.response?.data?.error || 'Failed to submit application.';
      alert(`Submission Error: ${errorMsg}`);
    } finally {
      setLoading(false);
    }
  };

  if (submitted) {
    return (
      <div style={{ minHeight: '100vh', backgroundColor: '#1e293b', padding: '60px 20px', display: 'flex', justifyContent: 'center', alignItems: 'center', fontFamily: 'Inter, system-ui, sans-serif' }}>
        <div style={{ backgroundColor: '#fff', padding: '48px', borderRadius: '12px', textAlign: 'center', maxWidth: '500px', boxShadow: '0 20px 40px rgba(0,0,0,0.2)' }}>
          <div style={{ color: '#10b981', marginBottom: '20px' }}><CheckCircle2 size={64} style={{ margin: '0 auto' }} /></div>
          <h2 style={{ fontSize: '24px', fontWeight: 700, color: '#1e293b', marginBottom: '16px' }}>Application Submitted!</h2>
          <p style={{ color: '#64748b', marginBottom: '8px', lineHeight: 1.6 }}>Thank you for applying to IBES. Your application is now in review.</p>
          <div style={{ backgroundColor: '#f0f9ff', padding: '16px', borderRadius: '8px', border: '1px solid #bae6fd', marginBottom: '32px', display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{ fontSize: '24px' }}>📧</div>
            <div style={{ color: '#0369a1', fontSize: '14px', textAlign: 'left', lineHeight: 1.5 }}>
              A confirmation email has been sent to <strong style={{ color: '#0284c7' }}>{formData.workEmail}</strong>. Please check your inbox (and spam folder) for further details.
            </div>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <button onClick={() => navigate('/select-form')} style={{ backgroundColor: '#1e293b', color: '#fff', border: 'none', padding: '12px', borderRadius: '6px', fontWeight: 600, cursor: 'pointer' }}>Submit another form</button>
            <button onClick={() => navigate('/')} style={{ backgroundColor: 'transparent', color: '#1e293b', border: '1px solid #e2e8f0', padding: '12px', borderRadius: '6px', fontWeight: 600, cursor: 'pointer' }}>Back to Home</button>
          </div>
        </div>
      </div>
    );
  }

  const styles = {
    container: { minHeight: '100vh', backgroundColor: '#1e293b', display: 'flex', justifyContent: 'center', padding: '40px 20px', fontFamily: 'Inter, system-ui, sans-serif' },
    card: { backgroundColor: '#fff', width: '100%', maxWidth: '1000px', borderRadius: '12px', boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)', overflow: 'hidden', padding: '40px' },
    header: { textAlign: 'center', marginBottom: '40px' },
    stepIndicator: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '20px 0', borderBottom: '1px solid #f1f5f9', marginBottom: '32px' },
    stepTitle: { fontSize: '28px', fontWeight: 700, color: '#1e293b' },
    sectionLabel: { backgroundColor: '#f8fafc', padding: '12px 20px', borderRadius: '6px', fontWeight: 600, color: '#64748b', fontSize: '15px', marginBottom: '24px' },
    grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))', gap: '24px', marginBottom: '24px' },
    fieldGroup: { display: 'flex', flexDirection: 'column', gap: '8px' },
    label: { fontSize: '14px', fontWeight: 600, color: '#475569' },
    required: { color: '#ef4444', marginLeft: '4px' },
    input: { padding: '12px 16px', border: '1px solid #e2e8f0', borderRadius: '8px', fontSize: '15px', outline: 'none', backgroundColor: '#fcfdfe', transition: 'border-color 0.2s' },
    textarea: { padding: '12px 16px', border: '1px solid #e2e8f0', borderRadius: '8px', fontSize: '15px', outline: 'none', resize: 'vertical', minHeight: '80px' },
    fileBtn: { display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 16px', border: '1px solid #e2e8f0', borderRadius: '8px', backgroundColor: '#fff', cursor: 'pointer', fontSize: '14px', fontWeight: 500, color: '#1e293b' },
    btnPrimary: { backgroundColor: '#002677', color: '#fff', border: 'none', padding: '12px 32px', borderRadius: '6px', fontWeight: 600, cursor: 'pointer', transition: 'all 0.2s' },
    btnSecondary: { backgroundColor: '#fff', color: '#64748b', border: '1px solid #e2e8f0', padding: '12px 32px', borderRadius: '6px', fontWeight: 600, cursor: 'pointer' }
  };

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <div style={styles.header}>
          <img src="/assets/images/logo.png" alt="IBES Logo" style={{ marginBottom: '20px', height: '80px', objectFit: 'contain' }} />
          <h2 style={{ fontSize: '22px', fontWeight: 600, color: '#1e293b', borderBottom: '2px solid #002677', display: 'inline-block', paddingBottom: '8px' }}>IBES Application Form</h2>
        </div>

        <div style={styles.stepIndicator}>
          <div style={styles.stepTitle}>Step {currentPage} / 3</div>
          <div style={{ width: '40px', height: '40px', backgroundColor: '#f1f5f9', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#cbd5e1' }}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor"><path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/></svg>
          </div>
        </div>

        <form onSubmit={handleSubmit}>
          {currentPage === 1 && (
            <div className="animate-in">
              <div style={styles.sectionLabel}>Personal Information:</div>
              <div style={styles.grid}>
                <div style={styles.fieldGroup}>
                  <label style={styles.label}>Full name and title of Applicant <span style={styles.required}>*</span></label>
                  <input style={styles.input} type="text" name="fullName" value={formData.fullName} onChange={handleChange} placeholder="Your answer" required />
                </div>
                <div style={styles.fieldGroup}>
                  <label style={styles.label}>Profile Picture <span style={styles.required}>*</span></label>
                  <p style={{ fontSize: '12px', color: '#64748b', margin: '0 0 4px 0' }}>Upload 1 supported file: image. Max 10 MB.</p>
                  <button type="button" style={styles.fileBtn} onClick={() => document.getElementById('profilePicture').click()}>
                    <Upload size={16} /> {files.profilePicture ? files.profilePicture.name : 'Add file'}
                  </button>
                  <input id="profilePicture" type="file" hidden accept="image/*" onChange={handleFileChange} name="profilePicture" />
                </div>
                <div style={styles.fieldGroup}>
                  <label style={styles.label}>Gender <span style={styles.required}>*</span></label>
                  <select style={styles.input} name="gender" value={formData.gender} onChange={handleChange} required>
                    <option value="">Select Gender</option>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                  </select>
                </div>
                {applicationType === 'Module Leader' && (
                  <div style={styles.fieldGroup}>
                    <label style={styles.label}>Date of Birth <span style={styles.required}>*</span></label>
                    <input style={styles.input} type="date" name="dob" value={formData.dob} onChange={handleChange} required />
                  </div>
                )}
                <div style={styles.fieldGroup}>
                  <label style={styles.label}>Contact Number <span style={styles.required}>*</span></label>
                  <input style={styles.input} type="text" name="contactNumber" value={formData.contactNumber} onChange={handleChange} placeholder="Contact number" required />
                </div>
              </div>
              <div style={styles.fieldGroup}>
                <label style={styles.label}>Full home address (Including post code) <span style={styles.required}>*</span></label>
                <textarea style={styles.textarea} name="homeAddress" value={formData.homeAddress} onChange={handleChange} placeholder="Your answer" required />
              </div>
              <div style={{ ...styles.fieldGroup, marginTop: '24px' }}>
                <label style={styles.label}>Copy of {applicationType === 'Module Leader' ? 'Passport or ID' : 'Id/ Passport'} <span style={styles.required}>*</span></label>
                <p style={{ fontSize: '12px', color: '#64748b', margin: '0 0 4px 0' }}>
                  {applicationType === 'Module Leader' 
                    ? 'Upload 1 supported file: PDF or document. Max 10 MB.' 
                    : 'Upload up to 10 supported files: PDF or document. Max 10 MB per file.'}
                </p>
                <button type="button" style={styles.fileBtn} onClick={() => document.getElementById('idPassport').click()}>
                   <Upload size={16} /> {applicationType === 'Module Leader' 
                     ? (files.idPassport ? files.idPassport.name : 'Add file')
                     : (files.idPassport.length > 0 ? `${files.idPassport.length} files` : 'Add files')}
                </button>
                <input 
                  id="idPassport" 
                  type="file" 
                  hidden 
                  {...(applicationType !== 'Module Leader' && { multiple: true })}
                  onChange={handleFileChange} 
                  name="idPassport" 
                />
              </div>
            </div>
          )}

          {currentPage === 2 && (
            <div className="animate-in">
              <div style={styles.sectionLabel}>Professional Context & Employment:</div>
              <div style={styles.grid}>
                <div style={styles.fieldGroup}>
                  <label style={styles.label}>Occupation / Job title <span style={styles.required}>*</span></label>
                  <input style={styles.input} type="text" name="occupation" value={formData.occupation} onChange={handleChange} placeholder="Your answer" required />
                </div>
                <div style={styles.fieldGroup}>
                  <label style={styles.label}>Employer <span style={styles.required}>*</span></label>
                  <input style={styles.input} type="text" name="employer" value={formData.employer} onChange={handleChange} placeholder="Your answer" required />
                </div>
                <div style={styles.fieldGroup}>
                  <label style={styles.label}>Work e-mail address <span style={styles.required}>*</span></label>
                  <input style={styles.input} type="email" name="workEmail" value={formData.workEmail} onChange={handleChange} placeholder="Your answer" required />
                </div>
                <div style={styles.fieldGroup}>
                  <label style={styles.label}>Work telephone number <span style={styles.required}>*</span></label>
                  <input style={styles.input} type="text" name="workTelephone" value={formData.workTelephone} onChange={handleChange} placeholder="Your answer" required />
                </div>
                <div style={styles.fieldGroup}>
                  <label style={styles.label}>Approved Centre (If different to employer) <span style={styles.required}>*</span></label>
                  <input style={styles.input} type="text" name="approvedCentre" value={formData.approvedCentre} onChange={handleChange} placeholder="Your answer" required />
                </div>
                <div style={styles.fieldGroup}>
                  <label style={styles.label}>IBES programme(s) which you will deliver and assess <span style={styles.required}>*</span></label>
                  <select style={styles.input} name="ibesProgrammes" value={formData.ibesProgrammes} onChange={handleChange} required>
                    <option value="">Choose</option>
                    <option value="Bachelor of Science (Hons) in Computer Science">Bachelor of Science (Hons) in Computer Science</option>
                    <option value="Bachelor of Arts in Education">Bachelor of Arts in Education</option>
                    <option value="Bachelors of Arts(Hons) in Business Administration">Bachelors of Arts(Hons) in Business Administration</option>
                    <option value="Master of Education - M.Ed">Master of Education - M.Ed</option>
                    <option value="Master of Business Administration">Master of Business Administration</option>
                    <option value="Mastère TESOL">Mastère TESOL</option>
                    <option value="Doctor of Education (EdD) Research Mode">Doctor of Education (EdD) Research Mode</option>
                    <option value="Doctor of Education (EdD) Mixed Mode">Doctor of Education (EdD) Mixed Mode</option>
                    <option value="Doctor of Business Administration (Research)">Doctor of Business Administration (Research)</option>
                    <option value="Doctor of Business Administration (DBA) Mixed Mode">Doctor of Business Administration (DBA) Mixed Mode</option>
                    {programs.map(p => (
                      <option key={p._id} value={p.title}>{p.title}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div style={styles.fieldGroup}>
                <label style={styles.label}>Work address (Including post code Employer) <span style={styles.required}>*</span></label>
                <textarea style={styles.textarea} name="workAddress" value={formData.workAddress} onChange={handleChange} placeholder="Your answer" />
              </div>
              <div style={{ ...styles.fieldGroup, marginTop: '24px' }}>
                <label style={styles.label}>IBES module(s) which you will teach and assess <span style={styles.required}>*</span></label>
                <select style={styles.input} name="ibesModules" value={formData.ibesModules} onChange={handleChange} required>
                  <option value="">Choose</option>
                  {getModulesByProgram(formData.ibesProgrammes).map((module, index) => (
                    <option key={index} value={module}>{module}</option>
                  ))}
                </select>
              </div>
              <div style={{ backgroundColor: '#f8fafc', padding: '16px 20px', borderRadius: '6px', border: '1px solid #e2e8f0', marginTop: '24px', marginBottom: '16px' }}>
                <div style={{ fontSize: '13px', lineHeight: 1.5, color: '#475569' }}>
                   Please complete the following information with your most recent experience/evidence first (the boxes should expand to fit your text)
                </div>
              </div>
              <div style={styles.fieldGroup}>
                <label style={styles.label}>Employment history <span style={styles.required}>*</span></label>
                <textarea style={styles.textarea} name="employmentHistory" value={formData.employmentHistory} onChange={handleChange} placeholder="Your answer" />
              </div>
              <div style={{ ...styles.fieldGroup, marginTop: '24px' }}>
                <label style={styles.label}>Resume / CV <span style={styles.required}>*</span></label>
                <p style={{ fontSize: '12px', color: '#64748b', margin: '0 0 4px 0' }}>
                  {applicationType === 'Module Leader' 
                    ? 'Upload 1 supported file: PDF or document. Max 10 MB.' 
                    : 'Upload up to 10 supported files: PDF or document. Max 10 MB per file.'}
                </p>
                <button type="button" style={styles.fileBtn} onClick={() => document.getElementById('resumeCv').click()}>
                   <Upload size={16} /> {applicationType === 'Module Leader'
                     ? (files.resumeCv ? files.resumeCv.name : 'Add file')
                     : (files.resumeCv.length > 0 ? `${files.resumeCv.length} files` : 'Add files')}
                </button>
                <input 
                  id="resumeCv" 
                  type="file" 
                  hidden 
                  {...(applicationType !== 'Module Leader' && { multiple: true })}
                  onChange={handleFileChange} 
                  name="resumeCv" 
                />
              </div>
            </div>
          )}

          {currentPage === 3 && (
            <div className="animate-in">
              <div style={styles.sectionLabel}>Professional qualifications</div>
              <div style={styles.grid}>
                 <div style={styles.fieldGroup}>
                    <label style={styles.label}>Achieved (with dates) <span style={styles.required}>*</span></label>
                    <textarea style={styles.textarea} name="profQualAchieved" value={formData.profQualAchieved} onChange={handleChange} placeholder="Your answer" />
                 </div>
                 <div style={styles.fieldGroup}>
                    <label style={styles.label}>Working towards (with dates) <span style={styles.required}>*</span></label>
                    <textarea style={styles.textarea} name="profQualWorkingTowards" value={formData.profQualWorkingTowards} onChange={handleChange} placeholder="Your answer" />
                 </div>
              </div>
              
              <div style={{ ...styles.fieldGroup, marginTop: '24px' }}>
                <label style={styles.label}>Certified copy of Certificates <span style={styles.required}>*</span></label>
                <p style={{ fontSize: '12px', color: '#64748b', margin: '0 0 4px 0' }}>Upload up to 10 supported files: PDF or document. Max 10 MB per file.</p>
                <button type="button" style={styles.fileBtn} onClick={() => document.getElementById('certifiedCertificates').click()}>
                  <Upload size={16} /> {files.certifiedCertificates.length > 0 ? `${files.certifiedCertificates.length} files` : 'Add file'}
                </button>
                <input id="certifiedCertificates" type="file" multiple hidden onChange={handleFileChange} name="certifiedCertificates" />
              </div>
              <div style={{ ...styles.fieldGroup, marginTop: '24px' }}>
                <label style={styles.label}>Certified copy of Transcripts <span style={styles.required}>*</span></label>
                <p style={{ fontSize: '12px', color: '#64748b', margin: '0 0 4px 0' }}>Upload up to 10 supported files: PDF or document. Max 10 MB per file.</p>
                <button type="button" style={styles.fileBtn} onClick={() => document.getElementById('certifiedTranscripts').click()}>
                  <Upload size={16} /> {files.certifiedTranscripts.length > 0 ? `${files.certifiedTranscripts.length} files` : 'Add file'}
                </button>
                <input id="certifiedTranscripts" type="file" multiple hidden onChange={handleFileChange} name="certifiedTranscripts" />
              </div>

              <div style={{ ...styles.sectionLabel, marginTop: '32px' }}>Teaching qualifications / Experience:</div>
              <div style={styles.grid}>
                 <div style={styles.fieldGroup}>
                    <label style={styles.label}>Achieved (with dates): <span style={styles.required}>*</span></label>
                    <textarea style={styles.textarea} name="teachingQualAchieved" value={formData.teachingQualAchieved} onChange={handleChange} placeholder="Your answer" />
                 </div>
                 <div style={styles.fieldGroup}>
                    <label style={styles.label}>Working towards (with dates): <span style={styles.required}>*</span></label>
                    <textarea style={styles.textarea} name="teachingQualWorkingTowards" value={formData.teachingQualWorkingTowards} onChange={handleChange} placeholder="Your answer" />
                 </div>
              </div>

              <div style={{ ...styles.fieldGroup, marginTop: '24px' }}>
                <label style={styles.label}>Evidence of teaching and assessing at the appropriate level (with dates) <span style={styles.required}>*</span></label>
                <textarea style={styles.textarea} name="evidenceOfTeaching" value={formData.evidenceOfTeaching} onChange={handleChange} placeholder="Your answer" />
              </div>

              <div style={{ ...styles.fieldGroup, marginTop: '24px' }}>
                <label style={styles.label}>Evidence of research / consultancy and scholarly activity (with dates) <span style={styles.required}>*</span></label>
                <textarea style={styles.textarea} name="evidenceOfResearch" value={formData.evidenceOfResearch} onChange={handleChange} placeholder="Your answer" />
              </div>

              <div style={{ ...styles.fieldGroup, marginTop: '24px', marginBottom: '12px' }}>
                <label style={styles.label}>Relevant professional membership <span style={styles.required}>*</span></label>
                <textarea style={styles.textarea} name="professionalMembership" value={formData.professionalMembership} onChange={handleChange} placeholder="Your answer" />
              </div>

              <div style={{ backgroundColor: '#f8fafc', padding: '24px', borderRadius: '12px', border: '1px solid #e2e8f0', marginTop: '24px', marginBottom: '32px', display: 'flex', gap: '16px', alignItems: 'flex-start' }}>
                <input 
                  type="checkbox" 
                  name="certifiedTrue" 
                  checked={formData.certifiedTrue} 
                  onChange={handleChange}
                  required
                  style={{ width: '20px', height: '20px', marginTop: '2px', cursor: 'pointer' }}
                />
                <div style={{ fontSize: '13px', lineHeight: 1.6, color: '#475569', cursor: 'pointer' }} onClick={() => setFormData(p => ({ ...p, certifiedTrue: !p.certifiedTrue }))}>
                   I certify that information given in this form is true, complete and accurate and that no information has been omitted. I support the application as Approved Centre Supervisor and agree to the applicant undertaking ongoing academic and professional development to support relevant IBES programmes.
                </div>
              </div>

              <div style={styles.fieldGroup}>
                 <label style={styles.label}>Applicant Signature <span style={styles.required}>*</span></label>
                 <div style={{ border: '2px dashed #e2e8f0', borderRadius: '8px', overflow: 'hidden', height: '180px', backgroundColor: '#fcfdfe' }}>
                    <SignatureCanvas ref={sigPad} canvasProps={{ className: 'sigCanvas', style: { width: '100%', height: '100%' } }} />
                 </div>
                 <button type="button" onClick={() => sigPad.current.clear()} style={{ alignSelf: 'flex-start', color: '#002677', fontSize: '13px', fontStyle: 'italic', background: 'none', border: 'none', cursor: 'pointer', padding: '8px 0' }}>Clear Signature</button>
              </div>
            </div>
          )}

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '40px', paddingTop: '24px', borderTop: '1px solid #f1f5f9' }}>
            {currentPage > 1 && (
              <button type="button" onClick={() => setCurrentPage(prev => prev - 1)} style={styles.btnSecondary}>Back</button>
            )}
            <button type="button" onClick={handleSubmit} disabled={loading} style={styles.btnPrimary}>
              {loading ? 'Processing...' : (currentPage === 3 ? 'Submit Application' : 'Next Step')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
