import { useState, useEffect } from "react";
import { supabase } from "../supabase/client";
import { useNavigate } from "react-router-dom";
import { 
  FaFileAlt, 
  FaEye, 
  FaSignOutAlt, 
  FaUserCircle, 
  FaPlus, 
  FaHistory,
  FaCog,
  FaChevronRight,
  FaEdit,
  FaDownload,
  FaUsers,
  FaChartLine,
  FaClock,
  FaArrowRight
} from "react-icons/fa";
import Navbar from "../components/contexts/Navbar";

export default function Dashboard() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalResumes: 0,
    recentEdits: 0,
    totalDownloads: 0,
    last7Days: 0,
    todayViews: 0,
    completionRate: 0
  });
  const [recentResumes, setRecentResumes] = useState([]);
  const [todayActivity, setTodayActivity] = useState(0);

  useEffect(() => {
    getUserData();
    getResumeData();
    getDashboardStats();
  }, []);

  const getUserData = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      setUser(user);
    } catch (error) {
      console.error("Error fetching user:", error);
    }
  };

  const getResumeData = async () => {
    try {
      const { data: userData } = await supabase.auth.getUser();
      if (!userData.user) return;

      const { data, error } = await supabase
        .from('resumes')
        .select('*')
        .eq('user_id', userData.user.id)
        .order('created_at', { ascending: false })
        .limit(5);

      if (!error && data) {
        setRecentResumes(data || []);
      }
    } catch (error) {
      console.error("Error fetching resume data:", error);
    }
  };

  const getDashboardStats = async () => {
    setLoading(true);
    try {
      const { data: userData } = await supabase.auth.getUser();
      if (!userData.user) return;

      const userId = userData.user.id;
      const today = new Date().toISOString().split('T')[0];
      const sevenDaysAgo = new Date();
      sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
      const sevenDaysAgoStr = sevenDaysAgo.toISOString();

      // Get all resumes
      const { data: resumesData, error: resumesError } = await supabase
        .from('resumes')
        .select('*')
        .eq('user_id', userId);

      if (resumesError) throw resumesError;

      // Get today's activity
      const { data: todayData, error: todayError } = await supabase
        .from('resumes')
        .select('created_at')
        .eq('user_id', userId)
        .gte('created_at', `${today}T00:00:00`)
        .lte('created_at', `${today}T23:59:59`);

      // Get last 7 days activity
      const { data: weekData, error: weekError } = await supabase
        .from('resumes')
        .select('created_at')
        .eq('user_id', userId)
        .gte('created_at', sevenDaysAgoStr);

      // Calculate completion rate (resumes with all required fields)
      const completedResumes = resumesData?.filter(resume => 
        resume.full_name && 
        resume.email && 
        resume.education && 
        resume.experience
      ).length || 0;

      const totalResumes = resumesData?.length || 0;
      const completionRate = totalResumes > 0 
        ? Math.round((completedResumes / totalResumes) * 100)
        : 0;

      // Calculate total downloads (simulated for now - you can add download tracking)
      const totalDownloads = resumesData?.reduce((sum, resume) => 
        sum + (resume.downloads || 0), 0) || 0;

      // Update stats
      setStats({
        totalResumes: totalResumes,
        recentEdits: resumesData?.filter(resume => {
          const updated = new Date(resume.updated_at || resume.created_at);
          const now = new Date();
          const diffHours = (now - updated) / (1000 * 60 * 60);
          return diffHours < 24; // Edited in last 24 hours
        }).length || 0,
        totalDownloads: totalDownloads,
        last7Days: weekData?.length || 0,
        todayViews: todayData?.length || 0,
        completionRate: completionRate
      });

      // Calculate today's activity
      setTodayActivity(todayData?.length || 0);

    } catch (error) {
      console.error("Error fetching dashboard stats:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate('/login');
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric'
    });
  };

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good Morning';
    if (hour < 18) return 'Good Afternoon';
    return 'Good Evening';
  };

  if (loading) {
    return (
      <>
        <Navbar />
        <div className="loading-container">
          <div className="spinner"></div>
          <p>Loading dashboard...</p>
        </div>
      </>
    );
  }

  return (
    <>
      <Navbar />
      <div className="dashboard-container">
        <div className="dashboard-content">
          {/* Welcome Header */}
          <div className="dashboard-header">
            <div className="header-content">
              <h1 className="dashboard-title">{getGreeting()}, {user?.email?.split('@')[0] || 'User'}!</h1>
              <p className="dashboard-subtitle">Here's what's happening with your resumes today</p>
            </div>
            <div className="header-actions">
              <button 
                onClick={() => navigate('/resume-form')}
                className="btn btn-primary create-btn"
              >
                <FaPlus /> Create New Resume
              </button>
            </div>
          </div>

          {/* Stats Cards */}
          <div className="stats-section">
            <div className="stat-card">
              <div className="stat-icon-wrapper" style={{ background: 'linear-gradient(135deg, #6366f1, #8b5cf6)' }}>
                <FaFileAlt />
              </div>
              <div className="stat-content">
                <h3 className="stat-number">{stats.totalResumes}</h3>
                <p className="stat-label">Total Resumes</p>
                <div className="stat-trend">
                  <FaChartLine /> {stats.last7Days} this week
                </div>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-icon-wrapper" style={{ background: 'linear-gradient(135deg, #10b981, #059669)' }}>
                <FaEdit />
              </div>
              <div className="stat-content">
                <h3 className="stat-number">{stats.recentEdits}</h3>
                <p className="stat-label">Recent Edits</p>
                <div className="stat-trend">
                  <FaClock /> Last 24 hours
                </div>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-icon-wrapper" style={{ background: 'linear-gradient(135deg, #3b82f6, #1d4ed8)' }}>
                <FaDownload />
              </div>
              <div className="stat-content">
                <h3 className="stat-number">{stats.totalDownloads}</h3>
                <p className="stat-label">Total Downloads</p>
                <div className="stat-trend">
                  <FaArrowRight /> {stats.todayViews} today
                </div>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-icon-wrapper" style={{ background: 'linear-gradient(135deg, #8b5cf6, #7c3aed)' }}>
                <FaUsers />
              </div>
              <div className="stat-content">
                <h3 className="stat-number">{stats.completionRate}%</h3>
                <p className="stat-label">Completion Rate</p>
                <div className="stat-trend">
                  {stats.completionRate >= 80 ? 'Excellent' : 
                   stats.completionRate >= 50 ? 'Good' : 'Needs improvement'}
                </div>
              </div>
            </div>
          </div>

          {/* Today's Activity */}
          <div className="activity-card">
            <div className="activity-header">
              <h2><FaClock /> Today's Activity</h2>
              <span className="activity-count">{todayActivity}</span>
            </div>
            <div className="activity-content">
              {todayActivity > 0 ? (
                <div className="activity-items">
                  <div className="activity-item">
                    <div className="activity-icon" style={{ background: 'linear-gradient(135deg, #6366f1, #8b5cf6)' }}>
                      <FaFileAlt />
                    </div>
                    <div className="activity-info">
                      <h4>{todayActivity} resume{todayActivity > 1 ? 's' : ''} created/updated</h4>
                      <p>You've been active today</p>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="no-activity">
                  <p>No activity today. Start by creating a resume!</p>
                  <button 
                    onClick={() => navigate('/resume-form')}
                    className="btn btn-primary btn-sm"
                  >
                    <FaPlus /> Create Resume
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Main Content Grid */}
          <div className="dashboard-grid">
            {/* Left Column - Quick Actions */}
            <div className="dashboard-card quick-actions-card">
              <h2 className="card-title">
                <FaCog /> Quick Actions
              </h2>
              <div className="quick-actions-list">
                <button 
                  onClick={() => navigate('/resume-form')}
                  className="quick-action-btn primary-action"
                >
                  <FaPlus /> Create New Resume
                </button>
                <button 
                  onClick={() => navigate('/resume-preview')}
                  className="quick-action-btn secondary-action"
                >
                  <FaEye /> View All Resumes
                </button>
                <button 
                  onClick={() => navigate('/resume-preview')}
                  className="quick-action-btn info-action"
                >
                  <FaDownload /> Download Latest
                </button>
                <button 
                  onClick={handleLogout}
                  className="quick-action-btn danger-action"
                >
                  <FaSignOutAlt /> Logout
                </button>
              </div>
            </div>

            {/* Right Column - Recent Resumes */}
            <div className="dashboard-card recent-resumes-card">
              <div className="card-header">
                <h2 className="card-title">
                  <FaFileAlt /> Recent Resumes
                </h2>
                <button 
                  onClick={() => navigate('/resume-preview')}
                  className="view-all-btn"
                >
                  View All <FaChevronRight />
                </button>
              </div>

              {recentResumes.length === 0 ? (
                <div className="empty-resumes">
                  <FaFileAlt className="empty-icon" />
                  <h3>No Resumes Yet</h3>
                  <p>Create your first resume to get started</p>
                  <button 
                    onClick={() => navigate('/resume-form')}
                    className="btn btn-primary"
                  >
                    Create Resume
                  </button>
                </div>
              ) : (
                <div className="resumes-list">
                  {recentResumes.map((resume, index) => (
                    <div key={resume.id} className="resume-item">
                      <div className="resume-index">{index + 1}</div>
                      <div className="resume-info">
                        <h4 className="resume-name">{resume.full_name || 'Untitled Resume'}</h4>
                        <div className="resume-meta">
                          <span className="resume-date">Created: {formatDate(resume.created_at)}</span>
                          {resume.downloads > 0 && (
                            <span className="resume-downloads">
                              <FaDownload /> {resume.downloads}
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="resume-actions">
                        <button 
                          onClick={() => navigate(`/resume-form/${resume.id}`)}
                          className="action-btn edit-btn"
                          title="Edit"
                        >
                          <FaEdit />
                        </button>
                        <button 
                          onClick={() => navigate('/resume-preview')}
                          className="action-btn view-btn"
                          title="View"
                        >
                          <FaEye />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Progress Section */}
          <div className="progress-card">
            <h2 className="card-title">
              <FaChartLine /> Resume Completion Progress
            </h2>
            <div className="progress-content">
              <div className="progress-bar-container">
                <div 
                  className="progress-bar"
                  style={{ width: `${stats.completionRate}%` }}
                >
                  <span className="progress-text">{stats.completionRate}%</span>
                </div>
              </div>
              <div className="progress-stats">
                <div className="progress-stat">
                  <span className="stat-number">{stats.totalResumes}</span>
                  <span className="stat-label">Total Resumes</span>
                </div>
                <div className="progress-stat">
                  <span className="stat-number">
                    {Math.round(stats.totalResumes * (stats.completionRate / 100))}
                  </span>
                  <span className="stat-label">Completed</span>
                </div>
                <div className="progress-stat">
                  <span className="stat-number">
                    {stats.totalResumes - Math.round(stats.totalResumes * (stats.completionRate / 100))}
                  </span>
                  <span className="stat-label">In Progress</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}