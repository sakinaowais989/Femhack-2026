import { useState, useEffect } from "react";
import { supabase } from "../supabase/client";
import { useNavigate, useParams } from "react-router-dom";
import { useTheme } from "../components/contexts/ThemeContext";
import Navbar from "../components/contexts/Navbar";
import { 
  FiUser, FiMail, FiPhone, FiBookOpen, FiBriefcase, FiCode, 
  FiGlobe, FiFileText, FiArrowLeft, FiSave, FiEye, FiDownload,
  FiPlus, FiTrash2, FiAward, FiStar, FiLayout, FiCheck
} from "react-icons/fi";

// Professional Templates with different designs
const PROFESSIONAL_TEMPLATES = [
  { 
    id: 'modern', 
    name: 'Modern Professional', 
    description: 'Clean & contemporary design for tech professionals',
    color: '#4f46e5',
    bgGradient: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    font: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif",
    previewBg: '#f8fafc',
    textColor: '#1e293b',
    accentColor: '#4f46e5'
  },
  { 
    id: 'executive', 
    name: 'Executive Elite', 
    description: 'Sophisticated layout for senior roles & leadership',
    color: '#1e293b',
    bgGradient: 'linear-gradient(135deg, #1e293b 0%, #0f172a 100%)',
    font: "'Playfair Display', Georgia, 'Times New Roman', serif",
    previewBg: '#f1f5f9',
    textColor: '#0f172a',
    accentColor: '#0f172a'
  },
  { 
    id: 'creative', 
    name: 'Creative Artist', 
    description: 'Bold & artistic design for creative professionals',
    color: '#ec4899',
    bgGradient: 'linear-gradient(135deg, #ec4899 0%, #f43f5e 100%)',
    font: "'Poppins', -apple-system, BlinkMacSystemFont, sans-serif",
    previewBg: '#fdf2f8',
    textColor: '#831843',
    accentColor: '#ec4899'
  },
  { 
    id: 'academic', 
    name: 'Academic Scholar', 
    description: 'Formal layout for researchers & educators',
    color: '#059669',
    bgGradient: 'linear-gradient(135deg, #059669 0%, #10b981 100%)',
    font: "'Cormorant Garamond', Georgia, serif",
    previewBg: '#f0fdf4',
    textColor: '#064e3b',
    accentColor: '#059669'
  },
  { 
    id: 'tech', 
    name: 'Tech Innovator', 
    description: 'Modern design for IT & software professionals',
    color: '#3b82f6',
    bgGradient: 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)',
    font: "'Fira Code', 'Courier New', monospace",
    previewBg: '#0f172a',
    textColor: '#e2e8f0',
    accentColor: '#3b82f6'
  },
  { 
    id: 'elegant', 
    name: 'Elegant Classic', 
    description: 'Timeless elegant design for executives',
    color: '#d4af37',
    bgGradient: 'linear-gradient(135deg, #78350f 0%, #92400e 100%)',
    font: "'Times New Roman', 'Georgia', serif",
    previewBg: '#fffbeb',
    textColor: '#78350f',
    accentColor: '#d4af37'
  }
];

export default function ResumeForm() {
  const navigate = useNavigate();
  const { id } = useParams();
  const { isDark } = useTheme();
  const [form, setForm] = useState({
    full_name: '', email: '', phone: '', education: '',
    experience: '', skills: '', languages: '', profile_summary: '',
    template: 'modern', certificates: []
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [certInput, setCertInput] = useState('');
  const [showTemplateGallery, setShowTemplateGallery] = useState(false);

  useEffect(() => {
    if (id) fetchResume();
  }, [id]);

  const fetchResume = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase.from('resumes').select('*').eq('id', id).single();
      if (error) throw error;
      if (data) setForm({ ...data, certificates: data.certificates || [] });
    } catch (error) { setError('Failed to fetch resume'); }
    finally { setLoading(false); }
  };

  const handleChange = (e) => setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
  const addCertificate = () => { if (certInput.trim()) { setForm(prev => ({ ...prev, certificates: [...prev.certificates, certInput.trim()] })); setCertInput(''); } };
  const removeCertificate = (index) => { setForm(prev => ({ ...prev, certificates: prev.certificates.filter((_, i) => i !== index) })); };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Please login first');
      if (!form.full_name.trim()) throw new Error('Full name is required');
      if (!form.email.trim()) throw new Error('Email is required');

      const resumeData = {
        full_name: form.full_name.trim(), email: form.email.trim(), phone: form.phone?.trim() || '',
        education: form.education?.trim() || '', experience: form.experience?.trim() || '',
        skills: form.skills?.trim() || '', languages: form.languages?.trim() || '',
        profile_summary: form.profile_summary?.trim() || '', template: form.template,
        certificates: form.certificates, user_id: user.id, updated_at: new Date().toISOString()
      };

      let result;
      if (id) result = await supabase.from('resumes').update(resumeData).eq('id', id).eq('user_id', user.id);
      else result = await supabase.from('resumes').insert([{ ...resumeData, created_at: new Date().toISOString() }]);

      if (result.error) throw result.error;
      localStorage.setItem('resumePreview', JSON.stringify(form));
      setSuccess(id ? 'Resume updated!' : 'Resume created!');
      setTimeout(() => navigate('/resume-preview'), 1500);
    } catch (error) { setError(error.message); }
    finally { setLoading(false); }
  };

  const currentTemplate = PROFESSIONAL_TEMPLATES.find(t => t.id === form.template) || PROFESSIONAL_TEMPLATES[0];

  return (
    <>
      <Navbar />
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 pt-20">
        <div className="max-w-7xl mx-auto px-4 py-6">
          
          {/* Header */}
          <div className="bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-500 rounded-2xl p-6 mb-8 text-white">
            <div className="flex flex-wrap justify-between items-center">
              <div>
                <button onClick={() => navigate('/resume-preview')} className="flex items-center gap-2 text-white/80 hover:text-white mb-2"><FiArrowLeft /> Back</button>
                <h1 className="text-2xl font-bold">{id ? 'Edit Resume' : 'Create Resume'}</h1>
                <p className="text-white/80 text-sm mt-1">Choose from 6 professional templates</p>
              </div>
              <button onClick={() => setShowTemplateGallery(true)} className="bg-white/20 px-4 py-2 rounded-xl flex items-center gap-2"><FiLayout /> Browse Templates</button>
            </div>
          </div>

          {error && <div className="mb-4 p-3 bg-red-100 dark:bg-red-900/20 rounded-xl text-red-600 text-sm">{error}</div>}
          {success && <div className="mb-4 p-3 bg-green-100 dark:bg-green-900/20 rounded-xl text-green-600 text-sm">{success}</div>}

          {/* Template Gallery Modal */}
          {showTemplateGallery && (
            <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
              <div className="bg-white dark:bg-gray-800 rounded-2xl max-w-5xl w-full max-h-[80vh] overflow-y-auto">
                <div className="sticky top-0 bg-white dark:bg-gray-800 p-4 border-b flex justify-between items-center">
                  <h2 className="text-xl font-bold">Choose Template</h2>
                  <button onClick={() => setShowTemplateGallery(false)} className="p-2 hover:bg-gray-100 rounded-lg">✕</button>
                </div>
                <div className="p-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {PROFESSIONAL_TEMPLATES.map(template => (
                    <div key={template.id} onClick={() => { setForm(prev => ({ ...prev, template: template.id })); setShowTemplateGallery(false); }} className="cursor-pointer group">
                      <div className="rounded-xl overflow-hidden border-2 transition-all group-hover:border-indigo-500" style={{ borderColor: form.template === template.id ? template.color : '#e5e7eb' }}>
                        <div className="h-48 p-4" style={{ background: template.previewBg }}>
                          <div className="text-center" style={{ color: template.textColor }}>
                            <div className="w-12 h-12 mx-auto rounded-full mb-2 flex items-center justify-center" style={{ background: template.bgGradient }}><FiStar className="text-white" /></div>
                            <h3 className="font-bold" style={{ fontFamily: template.font }}>{template.name}</h3>
                            <p className="text-xs mt-1 opacity-75">{template.description}</p>
                          </div>
                        </div>
                        <div className="p-3 flex justify-between items-center" style={{ background: template.color + '10' }}>
                          <span className="text-sm font-medium">{template.name}</span>
                          {form.template === template.id && <FiCheck className="text-green-500" />}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Current Template Badge */}
          <div className="mb-6 p-4 rounded-xl flex justify-between items-center" style={{ background: currentTemplate.color + '15' }}>
            <div>
              <span className="text-sm font-medium">Current Template:</span>
              <span className="ml-2 font-bold" style={{ color: currentTemplate.color }}>{currentTemplate.name}</span>
              <p className="text-xs text-gray-500 mt-1">{currentTemplate.description}</p>
            </div>
            <button onClick={() => setShowTemplateGallery(true)} className="text-sm text-indigo-600 hover:underline">Change</button>
          </div>

          <form onSubmit={handleSubmit} className="grid lg:grid-cols-2 gap-6">
            {/* Left Column */}
            <div className="space-y-6">
              <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border">
                <h2 className="font-semibold mb-4 flex items-center gap-2"><FiUser /> Personal Info</h2>
                <div className="space-y-3">
                  <input name="full_name" placeholder="Full Name *" className="w-full px-4 py-2 border rounded-lg dark:bg-gray-700" value={form.full_name} onChange={handleChange} required />
                  <input name="email" placeholder="Email *" className="w-full px-4 py-2 border rounded-lg dark:bg-gray-700" value={form.email} onChange={handleChange} required />
                  <input name="phone" placeholder="Phone" className="w-full px-4 py-2 border rounded-lg dark:bg-gray-700" value={form.phone} onChange={handleChange} />
                </div>
              </div>

              <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border">
                <h2 className="font-semibold mb-4 flex items-center gap-2"><FiBookOpen /> Education</h2>
                <textarea name="education" rows="4" className="w-full px-4 py-2 border rounded-lg dark:bg-gray-700" placeholder="Bachelor's in Computer Science&#10;University Name, 2020-2024&#10;GPA: 3.8/4.0" value={form.education} onChange={handleChange} />
              </div>

              <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border">
                <h2 className="font-semibold mb-4 flex items-center gap-2"><FiBriefcase /> Experience</h2>
                <textarea name="experience" rows="5" className="w-full px-4 py-2 border rounded-lg dark:bg-gray-700" placeholder="Software Engineer&#10;Tech Company | 2022-Present&#10;• Developed features&#10;• Led team of 5" value={form.experience} onChange={handleChange} />
              </div>
            </div>

            {/* Right Column */}
            <div className="space-y-6">
              <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border">
                <h2 className="font-semibold mb-4 flex items-center gap-2"><FiCode /> Skills</h2>
                <textarea name="skills" rows="3" className="w-full px-4 py-2 border rounded-lg dark:bg-gray-700" placeholder="JavaScript, React, Node.js, Python" value={form.skills} onChange={handleChange} />
              </div>

              <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border">
                <h2 className="font-semibold mb-4 flex items-center gap-2"><FiGlobe /> Languages</h2>
                <textarea name="languages" rows="2" className="w-full px-4 py-2 border rounded-lg dark:bg-gray-700" placeholder="English (Fluent), Spanish (Intermediate)" value={form.languages} onChange={handleChange} />
              </div>

              <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border">
                <h2 className="font-semibold mb-4 flex items-center gap-2"><FiAward /> Certifications</h2>
                <div className="flex gap-2 mb-3">
                  <input type="text" className="flex-1 px-4 py-2 border rounded-lg dark:bg-gray-700" placeholder="Certificate name" value={certInput} onChange={(e) => setCertInput(e.target.value)} />
                  <button type="button" onClick={addCertificate} className="px-4 py-2 bg-indigo-600 text-white rounded-lg"><FiPlus /></button>
                </div>
                <div className="space-y-2 max-h-32 overflow-y-auto">
                  {form.certificates.map((cert, idx) => (
                    <div key={idx} className="flex justify-between items-center p-2 bg-gray-50 dark:bg-gray-700 rounded-lg">
                      <span className="text-sm">{cert}</span>
                      <button type="button" onClick={() => removeCertificate(idx)} className="text-red-500"><FiTrash2 size={16} /></button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border">
                <h2 className="font-semibold mb-4 flex items-center gap-2"><FiFileText /> Professional Summary</h2>
                <textarea name="profile_summary" rows="4" className="w-full px-4 py-2 border rounded-lg dark:bg-gray-700" placeholder="Passionate software engineer with 5+ years of experience in full-stack development..." value={form.profile_summary} onChange={handleChange} />
              </div>
            </div>
          </form>

          {/* Buttons */}
          <div className="flex justify-end gap-3 mt-8 pt-4 border-t">
            <button type="button" onClick={() => navigate('/resume-preview')} className="px-6 py-2.5 bg-gray-200 dark:bg-gray-700 rounded-xl font-medium hover:bg-gray-300 transition">Cancel</button>
            <button type="submit" onClick={handleSubmit} disabled={loading} className="px-6 py-2.5 bg-indigo-600 text-white rounded-xl font-medium hover:bg-indigo-700 transition flex items-center gap-2">
              {loading ? <><div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div> Saving...</> : <><FiSave /> Save Resume</>}
            </button>
          </div>
        </div>
      </div>
    </>
  );
}