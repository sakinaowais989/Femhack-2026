import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { FaArrowLeft, FaDownload, FaPrint, FaEdit } from "react-icons/fa";
import Navbar from "../components/contexts/Navbar";
import { jsPDF } from "jspdf";
import html2canvas from "html2canvas";

export default function ResumePreviewTemplate() {
  const navigate = useNavigate();
  const [resumeData, setResumeData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const data = localStorage.getItem('resumePreview');
    if (data) {
      setResumeData(JSON.parse(data));
    }
    setLoading(false);
  }, []);

  const handleDownloadPDF = async () => {
    try {
      const element = document.getElementById('resume-template');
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
      pdf.save(`${resumeData?.full_name || 'resume'}.pdf`);
      
    } catch (error) {
      console.error('Error generating PDF:', error);
      alert('Failed to download PDF');
    }
  };

  const handlePrint = () => {
    window.print();
  };

  if (loading) {
    return (
      <>
        <Navbar />
        <div className="loading-container">
          <div className="spinner"></div>
          <p>Loading preview...</p>
        </div>
      </>
    );
  }

  if (!resumeData) {
    return (
      <>
        <Navbar />
        <div className="preview-container">
          <div className="alert alert-danger">
            <p>No resume data found. Please create a resume first.</p>
            <button onClick={() => navigate('/resume-form')} className="btn btn-primary">
              Create Resume
            </button>
          </div>
        </div>
      </>
    );
  }

  // Get template style based on selected template
  const getTemplateStyle = (templateId) => {
    const templates = {
      modern: {
        primaryColor: '#4f46e5',
        secondaryColor: '#8b5cf6',
        fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif"
      },
      creative: {
        primaryColor: '#8b5cf6',
        secondaryColor: '#a78bfa',
        fontFamily: "'Helvetica Neue', Arial, sans-serif"
      },
      executive: {
        primaryColor: '#059669',
        secondaryColor: '#10b981',
        fontFamily: "'Georgia', 'Times New Roman', serif"
      },
      academic: {
        primaryColor: '#3b82f6',
        secondaryColor: '#60a5fa',
        fontFamily: "'Palatino Linotype', 'Book Antiqua', Palatino, serif"
      }
    };
    return templates[templateId] || templates.modern;
  };

  const templateStyle = getTemplateStyle(resumeData.template || 'modern');

  return (
    <>
      <Navbar />
      <div className="preview-template-container">
        <div className="preview-controls">
          <button onClick={() => navigate(-1)} className="btn btn-secondary">
            <FaArrowLeft /> Back to Editor
          </button>
          <div className="controls-group">
            <button onClick={handlePrint} className="btn btn-outline">
              <FaPrint /> Print
            </button>
            <button onClick={handleDownloadPDF} className="btn btn-primary">
              <FaDownload /> Download PDF
            </button>
          </div>
        </div>

        {/* Resume Template */}
        <div id="resume-template" className="resume-template" style={{ fontFamily: templateStyle.fontFamily }}>
          {/* Header */}
          <div className="resume-header" style={{ borderBottomColor: templateStyle.primaryColor }}>
            <h1 style={{ color: templateStyle.primaryColor }}>{resumeData.full_name}</h1>
            <div className="contact-info">
              {resumeData.email && <div><strong>Email:</strong> {resumeData.email}</div>}
              {resumeData.phone && <div><strong>Phone:</strong> {resumeData.phone}</div>}
            </div>
          </div>

          {/* Profile Summary */}
          {resumeData.profile_summary && (
            <div className="resume-section">
              <h2 style={{ color: templateStyle.primaryColor, borderBottomColor: templateStyle.secondaryColor }}>
                Professional Summary
              </h2>
              <p className="summary-text">{resumeData.profile_summary}</p>
            </div>
          )}

          {/* Education */}
          {resumeData.education && (
            <div className="resume-section">
              <h2 style={{ color: templateStyle.primaryColor, borderBottomColor: templateStyle.secondaryColor }}>
                Education
              </h2>
              <div className="content">
                {resumeData.education.split('\n').map((line, index) => (
                  <p key={index}>{line}</p>
                ))}
              </div>
            </div>
          )}

          {/* Experience */}
          {resumeData.experience && (
            <div className="resume-section">
              <h2 style={{ color: templateStyle.primaryColor, borderBottomColor: templateStyle.secondaryColor }}>
                Work Experience
              </h2>
              <div className="content">
                {resumeData.experience.split('\n').map((line, index) => (
                  <p key={index} className={line.startsWith('•') ? 'bullet-point' : ''}>
                    {line}
                  </p>
                ))}
              </div>
            </div>
          )}

          {/* Skills */}
          {resumeData.skills && (
            <div className="resume-section">
              <h2 style={{ color: templateStyle.primaryColor, borderBottomColor: templateStyle.secondaryColor }}>
                Skills
              </h2>
              <div className="skills-list">
                {resumeData.skills.split(',').map((skill, index) => (
                  <span 
                    key={index} 
                    className="skill-tag"
                    style={{ 
                      backgroundColor: `${templateStyle.primaryColor}20`,
                      color: templateStyle.primaryColor,
                      borderColor: templateStyle.primaryColor
                    }}
                  >
                    {skill.trim()}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Languages */}
          {resumeData.languages && (
            <div className="resume-section">
              <h2 style={{ color: templateStyle.primaryColor, borderBottomColor: templateStyle.secondaryColor }}>
                Languages
              </h2>
              <p>{resumeData.languages}</p>
            </div>
          )}

          {/* Footer */}
          <div className="resume-footer">
            <p>Generated using ResumeBuilder • {new Date().toLocaleDateString()}</p>
          </div>
        </div>

        <div className="preview-notes">
          <div className="note-card">
            <h4><FaEdit /> Editing Notes</h4>
            <ul>
              <li>This is a preview of how your resume will look</li>
              <li>Click "Back to Editor" to make changes</li>
              <li>Use "Print" for printing or "Download PDF" to save</li>
              <li>For best results, use Chrome or Firefox browsers</li>
            </ul>
          </div>
        </div>
      </div>
    </>
  );
}