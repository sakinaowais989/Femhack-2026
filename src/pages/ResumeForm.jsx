import { useState, useEffect } from "react";
import { supabase } from "../supabase/client";
import { useNavigate, useParams } from "react-router-dom";
import { 
  FaUser, 
  FaEnvelope, 
  FaPhone, 
  FaGraduationCap, 
  FaBriefcase, 
  FaCode, 
  FaLanguage, 
  FaFileAlt, 
  FaArrowLeft,
  FaSave,
  FaTimes,
  FaPalette,
  FaDownload,
  FaEye
} from "react-icons/fa";
import Navbar from "../components/contexts/Navbar";

// Resume Templates
const RESUME_TEMPLATES = [
  {
    id: 'modern',
    name: 'Modern Professional',
    description: 'Clean and contemporary design for tech professionals',
    color: '#4f46e5',
    icon: '💼',
    fields: {
      full_name: 'John Doe',
      email: 'john@example.com',
      phone: '+1 (123) 456-7890',
      education: 'B.S. Computer Science\nUniversity of Technology, 2020-2024\nGPA: 3.8/4.0',
      experience: 'Software Engineer Intern\nTech Solutions Inc. | Summer 2023\n• Developed full-stack web applications\n• Collaborated with cross-functional teams\n• Optimized application performance by 30%',
      skills: 'JavaScript, React, Node.js, Python, SQL, Git, AWS, Docker',
      languages: 'English (Native), Spanish (Intermediate)',
      profile_summary: 'Passionate software engineer with 2+ years of experience in web development. Seeking to leverage technical skills in a challenging role.'
    }
  },
  {
    id: 'creative',
    name: 'Creative Designer',
    description: 'Visually appealing for creative professionals',
    color: '#8b5cf6',
    icon: '🎨',
    fields: {
      full_name: 'Jane Smith',
      email: 'jane@design.com',
      phone: '+1 (987) 654-3210',
      education: 'B.A. Graphic Design\nDesign Institute, 2019-2023\nSpecialization: UI/UX Design',
      experience: 'UI/UX Designer\nCreative Agency | 2023-Present\n• Designed user interfaces for 15+ clients\n• Created wireframes and prototypes\n• Conducted user research and testing',
      skills: 'Figma, Adobe Creative Suite, HTML/CSS, User Research, Wireframing',
      languages: 'English (Fluent), French (Basic)',
      profile_summary: 'Creative UI/UX designer with expertise in creating engaging digital experiences. Passionate about user-centered design.'
    }
  },
  {
    id: 'executive',
    name: 'Executive',
    description: 'Professional layout for senior roles',
    color: '#059669',
    icon: '👔',
    fields: {
      full_name: 'Robert Johnson',
      email: 'robert@executive.com',
      phone: '+1 (555) 123-4567',
      education: 'MBA, Business Administration\nHarvard Business School, 2015-2017\nB.S. Economics, Stanford University, 2011-2015',
      experience: 'Senior Project Manager\nGlobal Corp Inc. | 2018-Present\n• Led team of 20+ professionals\n• Managed $5M+ annual budget\n• Increased operational efficiency by 25%',
      skills: 'Project Management, Strategic Planning, Team Leadership, Budgeting, Stakeholder Management',
      languages: 'English (Native), Mandarin (Intermediate)',
      profile_summary: 'Results-driven executive with 10+ years of experience in project management and team leadership. Proven track record in delivering complex projects.'
    }
  },
  {
    id: 'academic',
    name: 'Academic',
    description: 'Formal layout for researchers and educators',
    color: '#3b82f6',
    icon: '📚',
    fields: {
      full_name: 'Dr. Sarah Williams',
      email: 'sarah@university.edu',
      phone: '+1 (444) 555-6666',
      education: 'Ph.D. in Computer Science\nMIT, 2018-2022\nDissertation: "Machine Learning Applications"',
      experience: 'Research Assistant\nMIT AI Lab | 2020-2022\n• Published 5 research papers in top conferences\n• Developed novel ML algorithms\n• Supervised undergraduate students',
      skills: 'Machine Learning, Python, TensorFlow, Research Methodology, Data Analysis',
      languages: 'English (Fluent), German (Intermediate)',
      profile_summary: 'Dedicated researcher with expertise in machine learning and artificial intelligence. Published multiple papers in top-tier conferences.'
    }
  }
];

export default function ResumeForm() {
  const navigate = useNavigate();
  const { id } = useParams();
  const [form, setForm] = useState({
    full_name: '', 
    email: '', 
    phone: '', 
    education: '',
    experience: '', 
    skills: '', 
    languages: '', 
    profile_summary: '',
    template: 'modern'
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [showTemplates, setShowTemplates] = useState(false);

  useEffect(() => {
    if (id) {
      fetchResume();
    }
  }, [id]);

  const fetchResume = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('resumes')
        .select('*')
        .eq('id', id)
        .single();
      
      if (error) throw error;
      
      if (data) {
        setForm({
          full_name: data.full_name || '',
          email: data.email || '',
          phone: data.phone || '',
          education: data.education || '',
          experience: data.experience || '',
          skills: data.skills || '',
          languages: data.languages || '',
          profile_summary: data.profile_summary || '',
          template: data.template || 'modern'
        });
      }
    } catch (error) {
      setError('Failed to fetch resume: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const applyTemplate = (templateId) => {
    const template = RESUME_TEMPLATES.find(t => t.id === templateId);
    if (template) {
      setForm(prev => ({
        ...prev,
        ...template.fields,
        template: templateId
      }));
      setShowTemplates(false);
      setSuccess(`Applied ${template.name} template`);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      // Validate required fields
      if (!form.full_name.trim()) {
        throw new Error('Full name is required');
      }
      if (!form.email.trim()) {
        throw new Error('Email is required');
      }

      // Validate email format
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(form.email)) {
        throw new Error('Please enter a valid email address');
      }

      // Get current user
      const { data: userData, error: userError } = await supabase.auth.getUser();
      
      if (userError || !userData.user) {
        throw new Error('Please login first');
      }

      const userId = userData.user.id;
      
      // Prepare resume data
      const resumeData = {
        full_name: form.full_name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        education: form.education.trim(),
        experience: form.experience.trim(),
        skills: form.skills.trim(),
        languages: form.languages.trim(),
        profile_summary: form.profile_summary.trim(),
        template: form.template,
        user_id: userId,
        updated_at: new Date().toISOString()
      };

      let result;
      
      if (id) {
        // Update existing resume
        const { data: existingResume } = await supabase
          .from('resumes')
          .select('user_id')
          .eq('id', id)
          .single();

        if (existingResume && existingResume.user_id !== userId) {
          throw new Error('You do not have permission to edit this resume');
        }

        result = await supabase
          .from('resumes')
          .update(resumeData)
          .eq('id', id);
      } else {
        // Create new resume
        result = await supabase
          .from('resumes')
          .insert([{ 
            ...resumeData, 
            created_at: new Date().toISOString(),
            views: 0,
            downloads: 0
          }])
          .select();
      }

      if (result.error) throw result.error;

      const message = id ? 'Resume updated successfully!' : 'Resume created successfully!';
      setSuccess(message);
      
      // Show success for 2 seconds then redirect
      setTimeout(() => {
        navigate('/resume-preview');
      }, 2000);

    } catch (error) {
      setError(error.message);
      console.error('Error saving resume:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    if (window.confirm('Are you sure? Any unsaved changes will be lost.')) {
      navigate('/resume-preview');
    }
  };

  const handlePreview = () => {
    // Save current form data to localStorage for preview
    localStorage.setItem('resumePreview', JSON.stringify(form));
    window.open('/resume-preview-template', '_blank');
  };

  if (loading && id) {
    return (
      <>
        <Navbar />
        <div className="loading-container">
          <div className="spinner"></div>
          <p>Loading resume data...</p>
        </div>
      </>
    );
  }

  return (
    <>
      <Navbar />
      <div className="form-container">
        <div className="form-card">
          <div className="form-header">
            <div className="header-top">
              <button onClick={handleCancel} className="back-btn">
                <FaArrowLeft /> Back to Resumes
              </button>
              <div className="header-actions">
                <button
                  onClick={handlePreview}
                  className="btn btn-outline"
                  disabled={loading}
                >
                  <FaEye /> Preview
                </button>
                <button
                  onClick={() => setShowTemplates(!showTemplates)}
                  className="btn btn-outline"
                >
                  <FaPalette /> Templates
                </button>
              </div>
            </div>
            <h2 className="form-title">
              <FaFileAlt /> {id ? 'Edit Resume' : 'Create New Resume'}
            </h2>
            <p className="form-subtitle">
              Fill in all the details below to create a professional resume
            </p>
          </div>

          {error && (
            <div className="alert alert-danger">
              <p className="mb-0">{error}</p>
            </div>
          )}

          {success && (
            <div className="alert alert-success">
              <p className="mb-0">{success}</p>
            </div>
          )}

          {/* Template Selector Modal */}
          {showTemplates && (
            <div className="template-modal">
              <div className="template-modal-content">
                <div className="template-header">
                  <h3><FaPalette /> Choose a Template</h3>
                  <button 
                    onClick={() => setShowTemplates(false)}
                    className="close-btn"
                  >
                    &times;
                  </button>
                </div>
                <div className="templates-grid">
                  {RESUME_TEMPLATES.map(template => (
                    <div 
                      key={template.id}
                      className="template-card"
                      onClick={() => applyTemplate(template.id)}
                      style={{ borderColor: template.color }}
                    >
                      <div 
                        className="template-icon"
                        style={{ backgroundColor: `${template.color}20`, color: template.color }}
                      >
                        {template.icon}
                      </div>
                      <h4 className="template-name">{template.name}</h4>
                      <p className="template-desc">{template.description}</p>
                      <button className="template-select-btn">
                        Select Template
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="resume-form">
            {/* Template Selection */}
            <div className="form-section template-section">
              <h3 className="section-title">
                <FaPalette /> Resume Template
              </h3>
              <div className="template-selector">
                <select
                  name="template"
                  value={form.template}
                  onChange={handleChange}
                  className="form-input"
                  disabled={loading}
                >
                  {RESUME_TEMPLATES.map(template => (
                    <option key={template.id} value={template.id}>
                      {template.name}
                    </option>
                  ))}
                </select>
                <p className="template-hint">
                  Selected: {RESUME_TEMPLATES.find(t => t.id === form.template)?.name}
                </p>
              </div>
            </div>

            {/* Personal Information */}
            <div className="form-section">
              <h3 className="section-title">
                <FaUser /> Personal Information
              </h3>
              <div className="form-grid">
                <div className="input-group">
                  <label className="form-label">
                    Full Name <span className="required">*</span>
                  </label>
                  <input
                    type="text"
                    name="full_name"
                    placeholder="John Doe"
                    value={form.full_name}
                    onChange={handleChange}
                    className="form-input"
                    required
                    disabled={loading}
                  />
                </div>

                <div className="input-group">
                  <label className="form-label">
                    Email <span className="required">*</span>
                  </label>
                  <input
                    type="email"
                    name="email"
                    placeholder="john@example.com"
                    value={form.email}
                    onChange={handleChange}
                    className="form-input"
                    required
                    disabled={loading}
                  />
                </div>

                <div className="input-group">
                  <label className="form-label">Phone Number</label>
                  <input
                    type="tel"
                    name="phone"
                    placeholder="+1 (123) 456-7890"
                    value={form.phone}
                    onChange={handleChange}
                    className="form-input"
                    disabled={loading}
                  />
                </div>
              </div>
            </div>

            {/* Education */}
            <div className="form-section">
              <h3 className="section-title">
                <FaGraduationCap /> Education
              </h3>
              <div className="input-group">
                <label className="form-label">Educational Background</label>
                <textarea
                  name="education"
                  placeholder="Enter your educational details (e.g., Bachelor's in Computer Science, University Name, 2020-2024, GPA: 3.8)"
                  value={form.education}
                  onChange={handleChange}
                  className="form-textarea"
                  rows="4"
                  disabled={loading}
                />
                <small className="form-hint">
                  Format: Degree, Institution, Year, GPA/Achievements (Separate with new lines)
                </small>
              </div>
            </div>

            {/* Experience */}
            <div className="form-section">
              <h3 className="section-title">
                <FaBriefcase /> Work Experience
              </h3>
              <div className="input-group">
                <label className="form-label">Professional Experience</label>
                <textarea
                  name="experience"
                  placeholder="Job Title\nCompany Name | Date\n• Responsibility/Achievement 1\n• Responsibility/Achievement 2"
                  value={form.experience}
                  onChange={handleChange}
                  className="form-textarea"
                  rows="5"
                  disabled={loading}
                />
                <small className="form-hint">
                  Use bullet points (•) for responsibilities and achievements
                </small>
              </div>
            </div>

            {/* Skills */}
            <div className="form-section">
              <h3 className="section-title">
                <FaCode /> Skills
              </h3>
              <div className="input-group">
                <label className="form-label">Technical & Professional Skills</label>
                <textarea
                  name="skills"
                  placeholder="JavaScript, React, Node.js, Project Management, Team Leadership"
                  value={form.skills}
                  onChange={handleChange}
                  className="form-textarea"
                  rows="3"
                  disabled={loading}
                />
                <small className="form-hint">
                  Separate skills with commas. Group related skills together.
                </small>
              </div>
            </div>

            {/* Languages */}
            <div className="form-section">
              <h3 className="section-title">
                <FaLanguage /> Languages
              </h3>
              <div className="input-group">
                <label className="form-label">Languages Spoken</label>
                <textarea
                  name="languages"
                  placeholder="English (Fluent), Spanish (Intermediate), French (Basic)"
                  value={form.languages}
                  onChange={handleChange}
                  className="form-textarea"
                  rows="2"
                  disabled={loading}
                />
                <small className="form-hint">
                  Include proficiency level: (Native), (Fluent), (Intermediate), (Basic)
                </small>
              </div>
            </div>

            {/* Profile Summary */}
            <div className="form-section">
              <h3 className="section-title">
                <FaFileAlt /> Profile Summary
              </h3>
              <div className="input-group">
                <label className="form-label">Professional Summary</label>
                <textarea
                  name="profile_summary"
                  placeholder="Write a brief professional summary highlighting your experience, skills, and career objectives."
                  value={form.profile_summary}
                  onChange={handleChange}
                  className="form-textarea"
                  rows="4"
                  disabled={loading}
                />
                <small className="form-hint">
                  Keep it concise (3-5 sentences) and impactful. Start with your profession and years of experience.
                </small>
              </div>
            </div>

            {/* Form Actions */}
            <div className="form-actions">
              <button
                type="button"
                onClick={handleCancel}
                className="btn btn-secondary"
                disabled={loading}
              >
                <FaTimes /> Cancel
              </button>
              <div className="action-group">
                <button
                  type="button"
                  onClick={handlePreview}
                  className="btn btn-outline"
                  disabled={loading}
                >
                  <FaEye /> Preview
                </button>
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={loading}
                >
                  {loading ? (
                    <>
                      <div className="spinner-border spinner-border-sm me-2"></div>
                      {id ? 'Updating...' : 'Creating...'}
                    </>
                  ) : (
                    <>
                      <FaSave /> {id ? 'Update Resume' : 'Save Resume'}
                    </>
                  )}
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>
    </>
  );
}