import { useState, useEffect } from "react";
import { supabase } from "../supabase/client";
import { useNavigate } from "react-router-dom";
import { useTheme } from "../components/contexts/ThemeContext";
import Navbar from "../components/contexts/Navbar";
import { FiFileText, FiEye, FiLogOut, FiPlus, FiSettings, FiChevronRight, FiEdit, FiDownload, FiBarChart2, FiClock, FiArrowRight, FiStar, FiTrendingUp, FiShield, FiCalendar, FiUser } from "react-icons/fi";

export default function Dashboard() {
  const navigate = useNavigate();
  const { isDark } = useTheme();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({ totalResumes: 0, recentEdits: 0, totalDownloads: 0, last7Days: 0, todayViews: 0, completionRate: 0 });
  const [recentResumes, setRecentResumes] = useState([]);
  const [todayActivity, setTodayActivity] = useState(0);

  useEffect(() => { getUserData(); getResumeData(); getDashboardStats(); }, []);

  const getUserData = async () => { try { const { data: { user } } = await supabase.auth.getUser(); setUser(user); } catch (error) { console.error("Error:", error); } };
  const getResumeData = async () => { try { const { data: userData } = await supabase.auth.getUser(); if (!userData.user) return; const { data, error } = await supabase.from('resumes').select('*').eq('user_id', userData.user.id).order('created_at', { ascending: false }).limit(5); if (!error && data) setRecentResumes(data || []); } catch (error) { console.error("Error:", error); } };
  const getDashboardStats = async () => {
    setLoading(true);
    try {
      const { data: userData } = await supabase.auth.getUser();
      if (!userData.user) return;
      const userId = userData.user.id;
      const today = new Date().toISOString().split('T')[0];
      const sevenDaysAgo = new Date(); sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
      const { data: resumesData } = await supabase.from('resumes').select('*').eq('user_id', userId);
      const { data: todayData } = await supabase.from('resumes').select('created_at').eq('user_id', userId).gte('created_at', `${today}T00:00:00`);
      const { data: weekData } = await supabase.from('resumes').select('created_at').eq('user_id', userId).gte('created_at', sevenDaysAgo.toISOString());
      const totalResumes = resumesData?.length || 0;
      const completedResumes = resumesData?.filter(r => r.full_name && r.email && r.education && r.experience).length || 0;
      const completionRate = totalResumes > 0 ? Math.round((completedResumes / totalResumes) * 100) : 0;
      const totalDownloads = resumesData?.reduce((sum, r) => sum + (r.downloads || 0), 0) || 0;
      setStats({ totalResumes: totalResumes, recentEdits: resumesData?.filter(r => { const updated = new Date(r.updated_at || r.created_at); return (new Date() - updated) < 24 * 60 * 60 * 1000; }).length || 0, totalDownloads: totalDownloads, last7Days: weekData?.length || 0, todayViews: todayData?.length || 0, completionRate: completionRate });
      setTodayActivity(todayData?.length || 0);
    } catch (error) { console.error("Error:", error); } finally { setLoading(false); }
  };

  const handleLogout = async () => { await supabase.auth.signOut(); navigate('/login'); };
  const formatDate = (dateString) => new Date(dateString).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  const getGreeting = () => { const hour = new Date().getHours(); if (hour < 12) return 'Good Morning'; if (hour < 18) return 'Good Afternoon'; return 'Good Evening'; };

  if (loading) return (<><Navbar /><div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900 pt-20"><div className="text-center"><div className="w-12 h-12 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div><p className="text-gray-500 dark:text-gray-400">Loading dashboard...</p></div></div></>);

  return (
    <>
      <Navbar />
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 pt-20 transition-colors duration-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-500 rounded-2xl p-6 md:p-8 mb-8 text-white shadow-xl">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <div><h1 className="text-2xl md:text-3xl font-bold mb-2">{getGreeting()}, <span className="bg-white/20 px-3 py-1 rounded-full inline-block">{user?.email?.split('@')[0] || 'User'}</span></h1><p className="text-white/80 text-sm md:text-base">Track and manage all your professional resumes</p></div>
              <button onClick={() => navigate('/resume-form')} className="bg-white text-indigo-600 px-5 py-2.5 rounded-xl font-semibold flex items-center gap-2 hover:shadow-lg transition-all w-full md:w-auto justify-center"><FiPlus size={18} /> Create New Resume <FiArrowRight size={16} /></button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
            <div className="bg-white dark:bg-gray-800 rounded-xl p-5 shadow-sm border border-gray-100 dark:border-gray-700 hover:shadow-md transition-all"><div className="flex items-center gap-4"><div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/30 rounded-xl flex items-center justify-center text-blue-600 dark:text-blue-400"><FiFileText size={24} /></div><div><h3 className="text-2xl font-bold text-gray-800 dark:text-white">{stats.totalResumes}</h3><p className="text-sm text-gray-500 dark:text-gray-400">Total Resumes</p><span className="text-xs text-green-600 dark:text-green-400">+{stats.last7Days} this week</span></div></div></div>
            <div className="bg-white dark:bg-gray-800 rounded-xl p-5 shadow-sm border border-gray-100 dark:border-gray-700 hover:shadow-md transition-all"><div className="flex items-center gap-4"><div className="w-12 h-12 bg-green-100 dark:bg-green-900/30 rounded-xl flex items-center justify-center text-green-600 dark:text-green-400"><FiEdit size={24} /></div><div><h3 className="text-2xl font-bold text-gray-800 dark:text-white">{stats.recentEdits}</h3><p className="text-sm text-gray-500 dark:text-gray-400">Recent Edits</p><span className="text-xs text-gray-500 dark:text-gray-400">Last 24 hours</span></div></div></div>
            <div className="bg-white dark:bg-gray-800 rounded-xl p-5 shadow-sm border border-gray-100 dark:border-gray-700 hover:shadow-md transition-all"><div className="flex items-center gap-4"><div className="w-12 h-12 bg-purple-100 dark:bg-purple-900/30 rounded-xl flex items-center justify-center text-purple-600 dark:text-purple-400"><FiDownload size={24} /></div><div><h3 className="text-2xl font-bold text-gray-800 dark:text-white">{stats.totalDownloads}</h3><p className="text-sm text-gray-500 dark:text-gray-400">Downloads</p><span className="text-xs text-green-600 dark:text-green-400">{stats.todayViews} today</span></div></div></div>
            <div className="bg-white dark:bg-gray-800 rounded-xl p-5 shadow-sm border border-gray-100 dark:border-gray-700 hover:shadow-md transition-all"><div className="flex items-center gap-4"><div className="w-12 h-12 bg-orange-100 dark:bg-orange-900/30 rounded-xl flex items-center justify-center text-orange-600 dark:text-orange-400"><FiBarChart2 size={24} /></div><div><h3 className="text-2xl font-bold text-gray-800 dark:text-white">{stats.completionRate}%</h3><p className="text-sm text-gray-500 dark:text-gray-400">Completion Rate</p><span className="text-xs text-yellow-600 dark:text-yellow-400 flex items-center gap-1"><FiStar size={12} /> {stats.completionRate >= 80 ? 'Excellent' : stats.completionRate >= 50 ? 'Good' : 'Needs improvement'}</span></div></div></div>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-xl p-6 mb-8 shadow-sm border border-gray-100 dark:border-gray-700"><div className="flex flex-wrap justify-between items-center mb-5"><div className="flex items-center gap-2"><FiClock className="text-indigo-500" size={20} /><h2 className="text-lg font-semibold text-gray-800 dark:text-white">Today's Activity</h2></div><span className="bg-indigo-100 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-400 px-3 py-1 rounded-full text-sm font-medium">{todayActivity} activities</span></div>
            {todayActivity > 0 ? (<div className="flex items-center gap-4 p-4 bg-gray-50 dark:bg-gray-700/50 rounded-xl"><div className="w-12 h-12 bg-indigo-100 dark:bg-indigo-900/30 rounded-xl flex items-center justify-center text-indigo-600 dark:text-indigo-400"><FiFileText size={20} /></div><div><h4 className="font-semibold text-gray-800 dark:text-white">{todayActivity} resume{todayActivity > 1 ? 's' : ''} processed</h4><p className="text-sm text-gray-500 dark:text-gray-400">Great progress! Keep building your professional profile.</p></div></div>) : (<div className="text-center py-8"><p className="text-gray-500 dark:text-gray-400 mb-3">No activity yet. Start by creating your first resume!</p><button onClick={() => navigate('/resume-form')} className="text-indigo-600 dark:text-indigo-400 border border-indigo-600 px-4 py-2 rounded-lg hover:bg-indigo-50 dark:hover:bg-indigo-900/20 transition inline-flex items-center gap-2"><FiPlus size={16} /> Create Resume</button></div>)}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
            <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-100 dark:border-gray-700 shadow-sm overflow-hidden"><div className="p-5 border-b border-gray-100 dark:border-gray-700"><div className="flex items-center gap-2"><FiSettings className="text-indigo-500" size={20} /><h3 className="font-semibold text-gray-800 dark:text-white">Quick Actions</h3></div></div><div className="p-5 space-y-3"><button onClick={() => navigate('/resume-form')} className="w-full bg-gradient-to-r from-indigo-500 to-purple-600 text-white py-3 rounded-xl font-medium flex items-center justify-center gap-2 hover:shadow-lg transition"><FiPlus size={18} /> Create New Resume</button><button onClick={() => navigate('/resume-preview')} className="w-full bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 py-3 rounded-xl font-medium flex items-center justify-center gap-2 hover:bg-gray-200 dark:hover:bg-gray-600 transition"><FiEye size={18} /> View All Resumes</button><button onClick={handleLogout} className="w-full bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 py-3 rounded-xl font-medium flex items-center justify-center gap-2 hover:bg-red-100 dark:hover:bg-red-900/30 transition"><FiLogOut size={18} /> Logout</button></div><div className="p-4 bg-gray-50 dark:bg-gray-700/50 border-t border-gray-100 dark:border-gray-700 flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400"><FiShield size={14} /><span>Your data is secure & encrypted</span></div></div>

            <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-100 dark:border-gray-700 shadow-sm overflow-hidden"><div className="p-5 border-b border-gray-100 dark:border-gray-700 flex flex-wrap justify-between items-center gap-3"><div className="flex items-center gap-2"><FiFileText className="text-indigo-500" size={20} /><h3 className="font-semibold text-gray-800 dark:text-white">Recent Resumes</h3></div><button onClick={() => navigate('/resume-preview')} className="text-indigo-600 dark:text-indigo-400 text-sm flex items-center gap-1 hover:gap-2 transition-all">View All <FiChevronRight size={14} /></button></div>
              {recentResumes.length === 0 ? (<div className="text-center py-12"><FiFileText size={48} className="mx-auto text-gray-300 dark:text-gray-600 mb-4" /><h4 className="font-semibold text-gray-800 dark:text-white mb-2">No Resumes Yet</h4><p className="text-sm text-gray-500 dark:text-gray-400 mb-4">Create your first resume to get started</p><button onClick={() => navigate('/resume-form')} className="bg-indigo-600 text-white px-5 py-2 rounded-lg text-sm font-medium hover:bg-indigo-700 transition">Create Resume</button></div>) : (<div className="divide-y divide-gray-100 dark:divide-gray-700">{recentResumes.map((resume, index) => (<div key={resume.id} className="p-4 flex flex-wrap items-center gap-3 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition"><div className="w-8 h-8 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-full flex items-center justify-center text-white font-semibold text-sm">{index + 1}</div><div className="flex-1 min-w-0"><h4 className="font-medium text-gray-800 dark:text-white truncate">{resume.full_name || 'Untitled Resume'}</h4><div className="flex flex-wrap gap-3 text-xs text-gray-500 dark:text-gray-400 mt-1"><span className="flex items-center gap-1"><FiCalendar size={12} /> {formatDate(resume.created_at)}</span>{resume.downloads > 0 && <span className="flex items-center gap-1"><FiDownload size={12} /> {resume.downloads} downloads</span>}</div></div><div className="flex gap-2"><button onClick={() => navigate(`/resume-form/${resume.id}`)} className="w-9 h-9 bg-blue-50 dark:bg-blue-900/30 rounded-lg flex items-center justify-center text-blue-600 dark:text-blue-400 hover:bg-blue-100 transition" title="Edit"><FiEdit size={16} /></button><button onClick={() => navigate('/resume-preview')} className="w-9 h-9 bg-green-50 dark:bg-green-900/30 rounded-lg flex items-center justify-center text-green-600 dark:text-green-400 hover:bg-green-100 transition" title="View"><FiEye size={16} /></button></div></div>))}</div>)}
            </div>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border border-gray-100 dark:border-gray-700"><div className="flex flex-wrap justify-between items-center mb-5"><div className="flex items-center gap-2"><FiTrendingUp className="text-indigo-500" size={20} /><h3 className="font-semibold text-gray-800 dark:text-white">Resume Completion Progress</h3></div><span className="text-indigo-600 dark:text-indigo-400 font-semibold">{stats.completionRate}% Complete</span></div><div className="h-3 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden mb-5"><div className="h-full bg-gradient-to-r from-indigo-500 to-purple-600 rounded-full transition-all duration-500" style={{ width: `${stats.completionRate}%` }}></div></div><div className="flex flex-wrap justify-around gap-4"><div className="text-center"><div className="text-2xl font-bold text-gray-800 dark:text-white">{stats.totalResumes}</div><div className="text-xs text-gray-500 dark:text-gray-400">Total</div></div><div className="text-center"><div className="text-2xl font-bold text-green-600 dark:text-green-400">{Math.round(stats.totalResumes * (stats.completionRate / 100))}</div><div className="text-xs text-gray-500 dark:text-gray-400">Completed</div></div><div className="text-center"><div className="text-2xl font-bold text-orange-500 dark:text-orange-400">{stats.totalResumes - Math.round(stats.totalResumes * (stats.completionRate / 100))}</div><div className="text-xs text-gray-500 dark:text-gray-400">Pending</div></div></div></div>
        </div>
      </div>
    </>
  );
}