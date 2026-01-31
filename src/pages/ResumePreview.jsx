import { useState, useEffect } from "react";
import { supabase } from "../supabase/client";
import { useNavigate } from "react-router-dom";
import { 
  FaEdit, 
  FaTrash, 
  FaFileDownload, 
  FaEye, 
  FaUser, 
  FaEnvelope, 
  FaPhone, 
  FaGraduationCap, 
  FaBriefcase, 
  FaCode, 
  FaLanguage, 
  FaFileAlt, 
  FaArrowLeft,
  FaPlus,
  FaCopy,
  FaCalendarAlt,
  FaPrint,
  FaCheck,
  FaTimes,
  FaShareAlt,
  FaStar,
  FaTag
} from "react-icons/fa";
import Navbar from "../components/contexts/Navbar";

export default function ResumePreview() {
  const [resumes, setResumes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [downloadingId, setDownloadingId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    fetchResumes();
  }, []);

  const fetchResumes = async () => {
    setLoading(true);
    setError('');
    try {
      const { data: userData, error: userError } = await supabase.auth.getUser();
      
      if (userError || !userData.user) {
        navigate('/login');
        return;
      }

      const { data, error } = await supabase
        .from('resumes')
        .select('*')
        .eq('user_id', userData.user.id)
        .order('created_at', { ascending: false });

      if (error) throw error;

      setResumes(data || []);
    } catch (error) {
      setError('Failed to load resumes: ' + error.message);
      console.error('Error fetching resumes:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this resume? This action cannot be undone.")) {
      return;
    }

    setDeletingId(id);
    try {
      const { error } = await supabase
        .from('resumes')
        .delete()
        .eq('id', id);

      if (error) throw error;

      // Update local state
      setResumes(resumes.filter(r => r.id !== id));
      setSuccess('Resume deleted successfully!');
      
      // Clear success message after 3 seconds
      setTimeout(() => setSuccess(''), 3000);
    } catch (error) {
      setError('Failed to delete resume: ' + error.message);
    } finally {
      setDeletingId(null);
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const handlePrintResume = async (resume) => {
    try {
      // Create a temporary div for printing
      const printWindow = window.open('', '_blank');
      
      printWindow.document.write(`
        <html>
          <head>
            <title>${resume.full_name || 'Resume'} - ResumeBuilder</title>
            <style>
              body { 
                font-family: Arial, sans-serif; 
                max-width: 800px; 
                margin: 0 auto; 
                padding: 40px;
                color: #333;
                line-height: 1.6;
              }
              .resume-header { 
                border-bottom: 2px solid #4f46e5; 
                padding-bottom: 20px; 
                margin-bottom: 30px; 
              }
              .header-name {
                font-size: 28px;
                font-weight: bold;
                color: #4f46e5;
                margin: 0 0 5px 0;
              }
              .header-contact {
                display: flex;
                flex-wrap: wrap;
                gap: 20px;
                margin: 10px 0;
                color: #666;
              }
              .section { 
                margin-bottom: 25px; 
                page-break-inside: avoid;
              }
              .section-title { 
                color: #4f46e5; 
                border-bottom: 1px solid #e5e7eb; 
                padding-bottom: 5px; 
                margin-bottom: 15px;
                font-size: 18px;
                font-weight: bold;
              }
              .section-content {
                white-space: pre-wrap;
              }
              .skills-list {
                display: flex;
                flex-wrap: wrap;
                gap: 10px;
                margin: 10px 0;
              }
              .skill-tag {
                background: #f3f4f6;
                padding: 5px 10px;
                border-radius: 4px;
                font-size: 14px;
              }
              .bullet-point {
                margin-left: 20px;
              }
              @media print {
                body {
                  padding: 20px;
                  margin: 0;
                }
                .resume-header {
                  page-break-after: avoid;
                }
                .section {
                  page-break-inside: avoid;
                }
              }
            </style>
          </head>
          <body>
            <div class="resume-header">
              <h1 class="header-name">${resume.full_name || 'Resume'}</h1>
              <div class="header-contact">
                ${resume.email ? `<div><strong>Email:</strong> ${resume.email}</div>` : ''}
                ${resume.phone ? `<div><strong>Phone:</strong> ${resume.phone}</div>` : ''}
              </div>
              ${resume.profile_summary ? `
                <div class="profile-summary">
                  <p><strong>Profile Summary:</strong> ${resume.profile_summary}</p>
                </div>
              ` : ''}
            </div>
            
            ${resume.education ? `
              <div class="section">
                <h2 class="section-title">Education</h2>
                <div class="section-content">${resume.education.replace(/\n/g, '<br>')}</div>
              </div>
            ` : ''}
            
            ${resume.experience ? `
              <div class="section">
                <h2 class="section-title">Work Experience</h2>
                <div class="section-content">${resume.experience.replace(/\n/g, '<br>')}</div>
              </div>
            ` : ''}
            
            ${resume.skills ? `
              <div class="section">
                <h2 class="section-title">Skills</h2>
                <div class="skills-list">
                  ${resume.skills.split(',').filter(skill => skill.trim()).map(skill => `
                    <span class="skill-tag">${skill.trim()}</span>
                  `).join('')}
                </div>
              </div>
            ` : ''}
            
            ${resume.languages ? `
              <div class="section">
                <h2 class="section-title">Languages</h2>
                <div class="section-content">${resume.languages}</div>
              </div>
            ` : ''}
            
            <div class="footer">
              <p style="color: #666; font-size: 12px; text-align: center; margin-top: 40px;">
                Generated by ResumeBuilder • ${new Date().toLocaleDateString()}
              </p>
            </div>
          </body>
        </html>
      `);
      
      printWindow.document.close();
      
      // Wait for content to load
      setTimeout(() => {
        printWindow.print();
        printWindow.close();
      }, 500);
      
    } catch (error) {
      console.error('Error printing resume:', error);
      alert('Failed to print resume. Please try again.');
    }
  };

  const handleDownloadPDF = async (resume) => {
    setDownloadingId(resume.id);
    try {
      // Create a temporary div for PDF generation
      const element = document.createElement('div');
      element.style.cssText = `
        position: absolute;
        left: -9999px;
        top: -9999px;
        width: 800px;
        padding: 40px;
        font-family: Arial, sans-serif;
        color: #333;
        line-height: 1.6;
        background: white;
      `;
      
      element.innerHTML = `
        <div style="border-bottom: 2px solid #4f46e5; padding-bottom: 20px; margin-bottom: 30px;">
          <h1 style="font-size: 28px; font-weight: bold; color: #4f46e5; margin: 0 0 5px 0;">
            ${resume.full_name || 'Resume'}
          </h1>
          <div style="display: flex; flex-wrap: wrap; gap: 20px; margin: 10px 0; color: #666;">
            ${resume.email ? `<div><strong>Email:</strong> ${resume.email}</div>` : ''}
            ${resume.phone ? `<div><strong>Phone:</strong> ${resume.phone}</div>` : ''}
          </div>
          ${resume.profile_summary ? `
            <div style="margin-top: 10px;">
              <p><strong>Profile Summary:</strong> ${resume.profile_summary}</p>
            </div>
          ` : ''}
        </div>
        
        ${resume.education ? `
          <div style="margin-bottom: 25px;">
            <h2 style="color: #4f46e5; border-bottom: 1px solid #e5e7eb; padding-bottom: 5px; margin-bottom: 15px; font-size: 18px; font-weight: bold;">
              Education
            </h2>
            <div style="white-space: pre-wrap;">${resume.education}</div>
          </div>
        ` : ''}
        
        ${resume.experience ? `
          <div style="margin-bottom: 25px;">
            <h2 style="color: #4f46e5; border-bottom: 1px solid #e5e7eb; padding-bottom: 5px; margin-bottom: 15px; font-size: 18px; font-weight: bold;">
              Work Experience
            </h2>
            <div style="white-space: pre-wrap;">${resume.experience}</div>
          </div>
        ` : ''}
        
        ${resume.skills ? `
          <div style="margin-bottom: 25px;">
            <h2 style="color: #4f46e5; border-bottom: 1px solid #e5e7eb; padding-bottom: 5px; margin-bottom: 15px; font-size: 18px; font-weight: bold;">
              Skills
            </h2>
            <div style="display: flex; flex-wrap: wrap; gap: 10px; margin: 10px 0;">
              ${resume.skills.split(',').filter(skill => skill.trim()).map(skill => `
                <span style="background: #f3f4f6; padding: 5px 10px; border-radius: 4px; font-size: 14px;">
                  ${skill.trim()}
                </span>
              `).join('')}
            </div>
          </div>
        ` : ''}
        
        ${resume.languages ? `
          <div style="margin-bottom: 25px;">
            <h2 style="color: #4f46e5; border-bottom: 1px solid #e5e7eb; padding-bottom: 5px; margin-bottom: 15px; font-size: 18px; font-weight: bold;">
              Languages
            </h2>
            <div>${resume.languages}</div>
          </div>
        ` : ''}
        
        <div style="color: #666; font-size: 12px; text-align: center; margin-top: 40px;">
          Generated by ResumeBuilder • ${new Date().toLocaleDateString()}
        </div>
      `;
      
      document.body.appendChild(element);
      
      // Generate PDF using html2canvas and jsPDF
      const { jsPDF } = await import('jspdf');
      const html2canvas = (await import('html2canvas')).default;
      
      const canvas = await html2canvas(element, {
        scale: 2,
        useCORS: true,
        logging: false
      });
      
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      const imgWidth = 190;
      const imgHeight = (canvas.height * imgWidth) / canvas.width;
      
      pdf.addImage(imgData, 'PNG', 10, 10, imgWidth, imgHeight);
      pdf.save(`${(resume.full_name || 'resume').replace(/\s+/g, '_')}_Resume.pdf`);
      
      // Clean up
      document.body.removeChild(element);
      
      setSuccess('PDF downloaded successfully!');
      setTimeout(() => setSuccess(''), 3000);
      
    } catch (error) {
      console.error('Error generating PDF:', error);
      setError('Failed to download PDF. Please try the Print option instead.');
    } finally {
      setDownloadingId(null);
    }
  };

  const handleDuplicateResume = async (resume) => {
    try {
      const { data: userData } = await supabase.auth.getUser();
      if (!userData.user) return;

      // Remove ID and created_at from original resume
      const { id, created_at, updated_at, ...resumeData } = resume;
      
      const newResume = {
        ...resumeData,
        full_name: `${resume.full_name} (Copy)`,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };

      const { error } = await supabase
        .from('resumes')
        .insert([newResume]);

      if (error) throw error;

      setSuccess('Resume duplicated successfully!');
      setTimeout(() => setSuccess(''), 3000);
      fetchResumes(); // Refresh the list
    } catch (error) {
      setError('Failed to duplicate resume: ' + error.message);
    }
  };

  const handleShareResume = (resume) => {
    const shareData = {
      title: `${resume.full_name || 'Resume'} - ResumeBuilder`,
      text: `Check out my resume created with ResumeBuilder`,
      url: window.location.origin + `/resume-form/${resume.id}`
    };
    
    if (navigator.share) {
      navigator.share(shareData)
        .then(() => setSuccess('Resume shared successfully!'))
        .catch(err => console.error('Error sharing:', err));
    } else {
      navigator.clipboard.writeText(shareData.url);
      setSuccess('Link copied to clipboard!');
    }
    
    setTimeout(() => setSuccess(''), 3000);
  };

  if (loading) {
    return (
      <>
        <Navbar />
        <div className="loading-container">
          <div className="spinner"></div>
          <p>Loading your resumes...</p>
        </div>
      </>
    );
  }

  return (
    <>
      <Navbar />
      <div className="preview-container vertical-layout">
        {/* Page Header */}
        <div className="page-header">
          <div className="header-top">
            <button onClick={() => navigate('/dashboard')} className="back-btn">
              <FaArrowLeft /> Dashboard
            </button>
            <button 
              onClick={() => navigate('/resume-form')}
              className="btn btn-primary create-new-btn"
            >
              <FaPlus /> Create New
            </button>
          </div>
          
          <div className="header-content">
            <h1 className="page-title">My Resumes</h1>
            <p className="page-subtitle">
              Manage and download all your professional resumes
            </p>
          </div>

          {/* Stats Bar */}
          <div className="stats-bar">
            <div className="stat-item">
              <div className="stat-number">{resumes.length}</div>
              <div className="stat-label">Total</div>
            </div>
            <div className="stat-item">
              <div className="stat-number">
                {resumes.filter(r => r.downloads > 0).length}
              </div>
              <div className="stat-label">Downloaded</div>
            </div>
            <div className="stat-item">
              <div className="stat-number">
                {resumes.filter(r => r.updated_at && new Date(r.updated_at) > new Date(Date.now() - 7*24*60*60*1000)).length}
              </div>
              <div className="stat-label">Recent</div>
            </div>
          </div>
        </div>

        {/* Alerts */}
        {error && (
          <div className="alert alert-danger">
            <div className="alert-content">
              <FaTimes className="alert-icon" />
              <p>{error}</p>
            </div>
            <button 
              onClick={() => setError('')}
              className="alert-close"
            >
              &times;
            </button>
          </div>
        )}

        {success && (
          <div className="alert alert-success">
            <div className="alert-content">
              <FaCheck className="alert-icon" />
              <p>{success}</p>
            </div>
            <button 
              onClick={() => setSuccess('')}
              className="alert-close"
            >
              &times;
            </button>
          </div>
        )}

        {/* Main Content */}
        <div className="main-content">
          {resumes.length === 0 ? (
            <div className="empty-state-vertical">
              <div className="empty-illustration">
                <FaFileAlt className="empty-icon" />
                <div className="empty-dots">
                  <div className="dot"></div>
                  <div className="dot"></div>
                  <div className="dot"></div>
                </div>
              </div>
              <h2>No Resumes Yet</h2>
              <p className="empty-description">
                Start building your professional resume to showcase your skills and experience
              </p>
              <button 
                onClick={() => navigate('/resume-form')}
                className="btn btn-primary btn-large"
              >
                <FaPlus /> Create Your First Resume
              </button>
            </div>
          ) : (
            <>
              {/* Resume Cards List - Vertical Layout */}
              <div className="resume-list-vertical">
                {resumes.map((resume) => (
                  <div key={resume.id} className="resume-card-vertical">
                    {/* Card Header */}
                    <div className="card-header">
                      <div className="header-left">
                        <div className="resume-avatar">
                          <FaUser />
                        </div>
                        <div className="resume-title">
                          <h3>{resume.full_name || 'Untitled Resume'}</h3>
                          <div className="resume-meta">
                            <span className="meta-item">
                              <FaCalendarAlt /> {formatDate(resume.created_at)}
                            </span>
                            <span className="meta-item">
                              <FaTag /> {resume.template || 'Modern'}
                            </span>
                            {resume.downloads > 0 && (
                              <span className="meta-item">
                                <FaFileDownload /> {resume.downloads}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                      <div className="header-right">
                        <div className="status-badge">
                          {resume.downloads > 0 ? 'Downloaded' : 'New'}
                        </div>
                      </div>
                    </div>

                    {/* Card Content */}
                    <div className="card-content">
                      {/* Contact Info */}
                      <div className="contact-section">
                        {resume.email && (
                          <div className="contact-item">
                            <FaEnvelope />
                            <span>{resume.email}</span>
                          </div>
                        )}
                        {resume.phone && (
                          <div className="contact-item">
                            <FaPhone />
                            <span>{resume.phone}</span>
                          </div>
                        )}
                      </div>

                      {/* Summary Preview */}
                      {resume.profile_summary && (
                        <div className="summary-section">
                          <h4><FaFileAlt /> Summary</h4>
                          <p className="summary-preview">
                            {resume.profile_summary.length > 120 
                              ? `${resume.profile_summary.substring(0, 120)}...` 
                              : resume.profile_summary}
                          </p>
                        </div>
                      )}

                      {/* Skills Preview */}
                      {resume.skills && (
                        <div className="skills-section">
                          <h4><FaCode /> Skills</h4>
                          <div className="skills-preview">
                            {resume.skills.split(',').slice(0, 3).map((skill, index) => (
                              <span key={index} className="skill-chip">
                                {skill.trim()}
                              </span>
                            ))}
                            {resume.skills.split(',').length > 3 && (
                              <span className="more-chip">
                                +{resume.skills.split(',').length - 3} more
                              </span>
                            )}
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Card Footer - Action Buttons */}
                    <div className="card-footer">
                      <div className="footer-actions">
                        {/* Primary Actions */}
                        <div className="action-group primary-actions">
                          <button
                            onClick={() => navigate(`/resume-form/${resume.id}`)}
                            className="btn btn-outline btn-icon"
                            title="Edit"
                            disabled={deletingId === resume.id}
                          >
                            <FaEdit />
                          </button>
                          <button
                            onClick={() => handleDownloadPDF(resume)}
                            className="btn btn-outline btn-icon"
                            title="Download PDF"
                            disabled={downloadingId === resume.id || deletingId === resume.id}
                          >
                            {downloadingId === resume.id ? (
                              <div className="spinner-small"></div>
                            ) : (
                              <FaFileDownload />
                            )}
                          </button>
                          <button
                            onClick={() => handlePrintResume(resume)}
                            className="btn btn-outline btn-icon"
                            title="Print"
                            disabled={deletingId === resume.id}
                          >
                            <FaPrint />
                          </button>
                        </div>

                        {/* Secondary Actions */}
                        <div className="action-group secondary-actions">
                          <button
                            onClick={() => handleDuplicateResume(resume)}
                            className="btn btn-ghost btn-icon"
                            title="Duplicate"
                            disabled={deletingId === resume.id}
                          >
                            <FaCopy />
                          </button>
                          <button
                            onClick={() => handleShareResume(resume)}
                            className="btn btn-ghost btn-icon"
                            title="Share"
                          >
                            <FaShareAlt />
                          </button>
                          <button
                            onClick={() => handleDelete(resume.id)}
                            className="btn btn-ghost btn-icon btn-danger"
                            title="Delete"
                            disabled={deletingId === resume.id}
                          >
                            {deletingId === resume.id ? (
                              <div className="spinner-small"></div>
                            ) : (
                              <FaTrash />
                            )}
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Bottom Actions */}
              <div className="bottom-actions">
                <button 
                  onClick={() => navigate('/resume-form')}
                  className="btn btn-primary btn-large"
                >
                  <FaPlus /> Create Another Resume
                </button>
                <button 
                  onClick={() => navigate('/dashboard')}
                  className="btn btn-outline"
                >
                  <FaArrowLeft /> Back to Dashboard
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </>
  );
}