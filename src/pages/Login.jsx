import { useState } from "react";
import { supabase } from "../supabase/client";
import { useNavigate } from "react-router-dom";
import { FcGoogle } from "react-icons/fc";
import { FaFacebook, FaEnvelope, FaLock, FaEye, FaEyeSlash } from "react-icons/fa";
import Navbar from "../components/contexts/Navbar";

export default function Login() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [oauthLoading, setOauthLoading] = useState({ google: false, facebook: false });
  const navigate = useNavigate();

  const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async e => {
    e.preventDefault();
    setError('');
    setLoading(true);

    if (!form.email || !form.password) {
      setError('Both fields are required');
      setLoading(false);
      return;
    }

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: form.email,
        password: form.password
      });

      if (error) throw error;

      // Login successful
      navigate('/dashboard');
    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleOAuthLogin = async (provider) => {
    setError('');
    setOauthLoading(prev => ({ ...prev, [provider]: true }));

    try {
      // Check if we're in development or production
      const siteUrl = window.location.origin;
      
      const { data, error } = await supabase.auth.signInWithOAuth({
        provider: provider,
        options: {
          redirectTo: `${siteUrl}/dashboard`,
          queryParams: {
            access_type: 'offline',
            prompt: 'consent',
          }
        }
      });

      if (error) throw error;

      // OAuth flow browser redirect karega, isliye yahan se aage ka code execute nahi hoga
      
    } catch (error) {
      setError(`Failed to login with ${provider}: ${error.message}`);
      setOauthLoading(prev => ({ ...prev, [provider]: false }));
    }
  };

  // Alternative OAuth method - direct redirect
  const handleOAuthDirect = (provider) => {
    setOauthLoading(prev => ({ ...prev, [provider]: true }));
    
    // Create OAuth URL manually
    const siteUrl = window.location.origin;
    const redirectTo = encodeURIComponent(`${siteUrl}/dashboard`);
    
    if (provider === 'google') {
      window.location.href = `https://${process.env.VITE_SUPABASE_PROJECT_ID}.supabase.co/auth/v1/authorize?provider=google&redirect_to=${redirectTo}`;
    } else if (provider === 'facebook') {
      window.location.href = `https://${process.env.VITE_SUPABASE_PROJECT_ID}.supabase.co/auth/v1/authorize?provider=facebook&redirect_to=${redirectTo}`;
    }
  };

  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };

  return (
    <>
      <Navbar />
      <div className="login-container">
        <div className="login-card">
          <div className="text-center mb-6">
            <h2 className="login-title">Welcome Back</h2>
            <p className="login-subtitle">Sign in to your account to continue</p>
          </div>

          {error && (
            <div className="alert alert-danger">
              <p className="mb-0">{error}</p>
            </div>
          )}

          {/* Email/Password Login Form */}
          <form onSubmit={handleSubmit} className="mb-4">
            <div className="input-group">
              <FaEnvelope className="input-icon" />
              <input
                type="email"
                className="form-control form-control-custom input-with-icon"
                placeholder="Email address"
                name="email"
                value={form.email}
                onChange={handleChange}
                disabled={loading}
              />
            </div>

            <div className="input-group">
              <FaLock className="input-icon" />
              <input
                type={showPassword ? "text" : "password"}
                className="form-control form-control-custom input-with-icon"
                placeholder="Password"
                name="password"
                value={form.password}
                onChange={handleChange}
                disabled={loading}
              />
              <button
                type="button"
                className="password-toggle"
                onClick={togglePasswordVisibility}
                disabled={loading}
              >
                {showPassword ? <FaEyeSlash /> : <FaEye />}
              </button>
            </div>

            <div className="forgot-password mb-3">
              <a href="/forgot-password">Forgot your password?</a>
            </div>

            <button
              type="submit"
              className={`btn btn-gradient w-100 ${loading ? 'loading' : ''}`}
              disabled={loading}
            >
              {loading ? (
                <>
                  <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                  Signing in...
                </>
              ) : (
                'Sign In'
              )}
            </button>
          </form>

          <div className="divider">
            <span>Or continue with</span>
          </div>

          {/* OAuth Buttons */}
          <div className="oauth-section">
            <div className="oauth-buttons">
              <button
                onClick={() => handleOAuthLogin('google')}
                className={`btn btn-oauth btn-google ${oauthLoading.google ? 'loading' : ''}`}
                disabled={oauthLoading.google || oauthLoading.facebook}
              >
                {oauthLoading.google ? (
                  <span className="spinner-border spinner-border-sm me-2"></span>
                ) : (
                  <FcGoogle size={22} />
                )}
                {oauthLoading.google ? 'Connecting...' : 'Google'}
              </button>

              <button
                onClick={() => handleOAuthLogin('facebook')}
                className={`btn btn-oauth btn-facebook ${oauthLoading.facebook ? 'loading' : ''}`}
                disabled={oauthLoading.google || oauthLoading.facebook}
              >
                {oauthLoading.facebook ? (
                  <span className="spinner-border spinner-border-sm me-2"></span>
                ) : (
                  <FaFacebook size={22} color="#1877F2" />
                )}
                {oauthLoading.facebook ? 'Connecting...' : 'Facebook'}
              </button>
            </div>

            {/* OAuth Alternative - Simple Method */}
            <div className="oauth-simple mt-3">
              <p className="text-center mb-2 text-muted">Or use direct links:</p>
              <div className="d-flex justify-content-center gap-3">
                <a 
                  href={`https://${process.env.VITE_SUPABASE_PROJECT_ID || 'your-project'}.supabase.co/auth/v1/authorize?provider=google`}
                  className="oauth-link"
                  onClick={(e) => {
                    e.preventDefault();
                    handleOAuthDirect('google');
                  }}
                >
                  <FcGoogle size={20} /> Google Login
                </a>
                <span className="text-muted">|</span>
                <a 
                  href={`https://${process.env.VITE_SUPABASE_PROJECT_ID || 'your-project'}.supabase.co/auth/v1/authorize?provider=facebook`}
                  className="oauth-link"
                  onClick={(e) => {
                    e.preventDefault();
                    handleOAuthDirect('facebook');
                  }}
                >
                  <FaFacebook size={20} color="#1877F2" /> Facebook Login
                </a>
              </div>
            </div>
          </div>

          <div className="signup-link mt-4">
            <p>
              Don't have an account? <a href="/signup">Sign Up</a>
            </p>
          </div>
        </div>
      </div>
    </>
  );
}