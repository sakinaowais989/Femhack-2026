import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useTheme } from "../components/contexts/ThemeContext";
import Navbar from "../components/contexts/Navbar";
import { FiArrowLeft, FiDownload, FiPrinter, FiShare2, FiSun, FiMoon } from "react-icons/fi";
import { jsPDF } from "jspdf";
import html2canvas from "html2canvas";

export default function ResumePreviewTemplate() {
  const navigate = useNavigate();
  const { isDark } = useTheme();
  const [resumeData, setResumeData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState(false);

  useEffect(() => {
    const data = localStorage.getItem('resumePreview');
    if (data) {
      setResumeData(JSON.parse(data));
    }
    setLoading(false);
  }, []);

  const handleDownloadPDF = async () => {
    if (!resumeData) return;
    setDownloading(true);
    try {
      const element = document.getElementById('resume-paper');
      const canvas = await html2canvas(element, { scale: 2, backgroundColor: '#ffffff' });
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      const imgWidth = 190;
      const imgHeight = (canvas.height * imgWidth) / canvas.width;
      pdf.addImage(imgData, 'PNG', 10, 10, imgWidth, imgHeight);
      pdf.save(`${resumeData.full_name || 'resume'}_Resume.pdf`);
    } catch (error) {
      console.error('PDF Error:', error);
    } finally {
      setDownloading(false);
    }
  };

  const handlePrint = () => window.print();

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({ title: 'My Resume', text: 'Check out my resume', url: window.location.href });
    } else {
      navigator.clipboard.writeText(window.location.href);
      alert('Link copied!');
    }
  };

  const getTemplateStyle = () => {
    const templates = {
      modern: { primary: '#4f46e5', secondary: '#8b5cf6', font: "'Inter', sans-serif", border: 'rounded' },
      executive: { primary: '#1e293b', secondary: '#334155', font: "'Playfair Display', serif", border: 'rounded' },
      creative: { primary: '#ec4899', secondary: '#f43f5e', font: "'Poppins', sans-serif", border: 'rounded' },
      tech: { primary: '#3b82f6', secondary: '#1e293b', font: "'Fira Code', monospace", border: 'rounded' },
      elegant: { primary: '#d4af37', secondary: '#78350f', font: "'Times New Roman', serif", border: 'rounded' }
    };
    return templates[resumeData?.template] || templates.modern;
  };

  const style = getTemplateStyle();

  if (loading) {
    return (
      <>
        <Navbar />
        <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900 pt-20">
          <div className="text-center">
            <div className="w-10 h-10 border-3 border-indigo-500 border-t-transparent rounded-full animate-spin mx-auto mb-3"></div>
            <p className="text-gray-500">Loading preview...</p>
          </div>
        </div>
      </>
    );
  }

  if (!resumeData) {
    return (
      <>
        <Navbar />
        <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900 pt-20">
          <div className="text-center">
            <div className="text-6xl mb-4">📄</div>
            <h2 className="text-xl font-semibold mb-2">No Resume Data</h2>
            <p className="text-gray-500 mb-4">Please create a resume first</p>
            <button onClick={() => navigate('/resume-form')} className="bg-indigo-600 text-white px-5 py-2 rounded-lg">Create Resume</button>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <Navbar />
      <div className="min-h-screen bg-gray-100 dark:bg-gray-900 pt-20 pb-10">
        <div className="max-w-4xl mx-auto px-4">
          
          {/* Toolbar */}
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-3 mb-6 flex flex-wrap justify-between items-center gap-3">
            <button onClick={() => navigate(-1)} className="flex items-center gap-2 px-4 py-2 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition">
              <FiArrowLeft size={18} /> Back
            </button>
            <div className="flex gap-2">
              <button onClick={handlePrint} className="flex items-center gap-2 px-4 py-2 bg-gray-100 dark:bg-gray-700 rounded-lg hover:bg-gray-200 transition">
                <FiPrinter size={16} /> Print
              </button>
              <button onClick={handleShare} className="flex items-center gap-2 px-4 py-2 bg-gray-100 dark:bg-gray-700 rounded-lg hover:bg-gray-200 transition">
                <FiShare2 size={16} /> Share
              </button>
              <button onClick={handleDownloadPDF} disabled={downloading} className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition">
                {downloading ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div> : <FiDownload size={16} />}
                {downloading ? 'Downloading...' : 'Download PDF'}
              </button>
            </div>
          </div>

          {/* Resume Paper */}
          <div id="resume-paper" className="bg-white rounded-xl shadow-xl overflow-hidden" style={{ fontFamily: style.font }}>
            {/* Header */}
            <div className="p-8 text-white" style={{ background: `linear-gradient(135deg, ${style.primary}, ${style.secondary})` }}>
              <h1 className="text-3xl font-bold mb-2">{resumeData.full_name || 'Your Name'}</h1>
              <div className="flex flex-wrap gap-4 text-sm opacity-90">
                {resumeData.email && <div>📧 {resumeData.email}</div>}
                {resumeData.phone && <div>📞 {resumeData.phone}</div>}
              </div>
            </div>

            <div className="p-8">
              {/* Summary */}
              {resumeData.profile_summary && (
                <div className="mb-6">
                  <h2 className="text-lg font-semibold mb-2 pb-1 border-b-2" style={{ color: style.primary, borderColor: style.primary }}>Professional Summary</h2>
                  <p className="text-gray-700 leading-relaxed">{resumeData.profile_summary}</p>
                </div>
              )}

              <div className="grid md:grid-cols-2 gap-6">
                {/* Left Column */}
                <div>
                  {/* Education */}
                  {resumeData.education && (
                    <div className="mb-6">
                      <h2 className="text-lg font-semibold mb-2 pb-1 border-b-2" style={{ color: style.primary, borderColor: style.primary }}>Education</h2>
                      <div className="whitespace-pre-wrap text-gray-700">{resumeData.education}</div>
                    </div>
                  )}

                  {/* Skills */}
                  {resumeData.skills && (
                    <div className="mb-6">
                      <h2 className="text-lg font-semibold mb-2 pb-1 border-b-2" style={{ color: style.primary, borderColor: style.primary }}>Skills</h2>
                      <div className="flex flex-wrap gap-2">
                        {resumeData.skills.split(',').map((skill, i) => (
                          <span key={i} className="px-3 py-1 rounded-full text-sm" style={{ background: `${style.primary}15`, color: style.primary }}>{skill.trim()}</span>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Languages */}
                  {resumeData.languages && (
                    <div className="mb-6">
                      <h2 className="text-lg font-semibold mb-2 pb-1 border-b-2" style={{ color: style.primary, borderColor: style.primary }}>Languages</h2>
                      <div className="whitespace-pre-wrap text-gray-700">{resumeData.languages}</div>
                    </div>
                  )}
                </div>

                {/* Right Column */}
                <div>
                  {/* Experience */}
                  {resumeData.experience && (
                    <div className="mb-6">
                      <h2 className="text-lg font-semibold mb-2 pb-1 border-b-2" style={{ color: style.primary, borderColor: style.primary }}>Work Experience</h2>
                      <div className="whitespace-pre-wrap text-gray-700">{resumeData.experience}</div>
                    </div>
                  )}

                  {/* Certificates */}
                  {resumeData.certificates && resumeData.certificates.length > 0 && (
                    <div className="mb-6">
                      <h2 className="text-lg font-semibold mb-2 pb-1 border-b-2" style={{ color: style.primary, borderColor: style.primary }}>Certifications</h2>
                      <ul className="list-disc list-inside text-gray-700">
                        {resumeData.certificates.map((cert, i) => <li key={i}>{cert}</li>)}
                      </ul>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="px-8 py-4 text-center text-xs text-gray-400 border-t">
              Generated by ResumeBuilder • {new Date().toLocaleDateString()}
            </div>
          </div>

          {/* Tips */}
          <div className="mt-6 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg text-center text-sm text-gray-600 dark:text-gray-300">
            💡 Tip: Click "Download PDF" to save your resume or "Print" to get a physical copy.
          </div>
        </div>
      </div>

      <style>{`
        @media print {
          .navbar, .preview-toolbar, .bg-gray-100, .bg-white\\/80, .shadow-sm, .rounded-xl, .flex, .gap-2, button, .mt-6, .p-4, .bg-blue-50 {
            display: none !important;
          }
          #resume-paper {
            margin: 0 !important;
            padding: 0 !important;
            box-shadow: none !important;
          }
          body {
            background: white !important;
            padding: 0 !important;
            margin: 0 !important;
          }
        }
      `}</style>
    </>
  );
}