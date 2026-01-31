import { useState } from "react";
import { supabase } from "../supabase/client";
import { useNavigate } from "react-router-dom";
import { FcGoogle } from "react-icons/fc";
import { FaFacebook, FaEnvelope, FaLock, FaUser, FaEye, FaEyeSlash } from "react-icons/fa";
import Navbar from "../components/contexts/Navbar";

export default function Signup() {
  const [form, setForm] = useState({ full_name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();

  const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async e => {
    e.preventDefault();
    setError('');
    setLoading(true);

    if (!form.email || !form.password || !form.full_name) {
      setError('All fields are required');
      setLoading(false);
      return;
    }

    // Simulate a small delay for better UX
    await new Promise(resolve => setTimeout(resolve, 500));

    const { data, error } = await supabase.auth.signUp({
      email: form.email,
      password: form.password,
      options: {
        data: {
          full_name: form.full_name
        }
      }
    });

    setLoading(false);

    if (error) setError(error.message);
    else {
      alert('Signup successful! Please check your email to confirm.');
      navigate('/login');
    }
  };

  const oauthLogin = async provider => {
    setLoading(true);
    const { error } = await supabase.auth.signInWithOAuth({
      provider,
      options: {
        redirectTo: `${window.location.origin}/dashboard`
      }
    });

    if (error) {
      setError(error.message);
      setLoading(false);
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
            <h2 className="login-title">Create Account</h2>
            <p className="login-subtitle">Sign up to start building your resume</p>
          </div>

          {error && (
            <div className="alert-danger">
              <p className="mb-0">{error}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="mb-4">
            <div className="input-group">
              <FaUser className="input-icon" />
              <input
                type="text"
                className="form-control form-control-custom input-with-icon"
                placeholder="Full Name"
                name="full_name"
                value={form.full_name}
                onChange={handleChange}
                disabled={loading}
              />
            </div>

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

            <div className="mb-4">
              <small className="text-muted">
                By signing up, you agree to our <a href="/terms" className="text-decoration-none">Terms</a> and <a href="/privacy" className="text-decoration-none">Privacy Policy</a>
              </small>
            </div>

            <button
              type="submit"
              className={`btn btn-gradient w-100 ${loading ? 'loading' : ''}`}
              disabled={loading}
            >
              {loading ? (
                <>
                  <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                  Creating Account...
                </>
              ) : (
                'Sign Up'
              )}
            </button>
          </form>

          <div className="divider">
            <span>Or sign up with</span>
          </div>

          <div className="d-flex justify-content-between oauth-buttons">
            <button
              onClick={() => oauthLogin('google')}
              className="btn btn-oauth btn-google"
              disabled={loading}
            >
              <FcGoogle size={22} /> Google
            </button>
            <button
              onClick={() => oauthLogin('facebook')}
              className="btn btn-oauth btn-facebook"
              disabled={loading}
            >
              <FaFacebook size={22} color="#1877F2" /> Facebook
            </button>
          </div>

          <div className="signup-link">
            <p>
              Already have an account? <a href="/login">Sign In</a>
            </p>
          </div>
        </div>
      </div>
    </>
  );
}