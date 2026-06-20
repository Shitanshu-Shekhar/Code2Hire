import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, Link } from 'react-router-dom';
import { api } from '../services/api';
import { loginSuccess, clearError } from '../redux/authSlice';
import { KeyRound, Mail, Loader2, User, School, Github, Linkedin, ArrowRight } from 'lucide-react';

export const Register = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { isAuthenticated } = useSelector((state) => state.auth);

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    college: '',
    github: '',
    linkedin: '',
    leetcodeUsername: '',
    githubUsername: ''
  });

  const [localLoading, setLocalLoading] = useState(false);
  const [localError, setLocalError] = useState('');

  useEffect(() => {
    dispatch(clearError());
    if (isAuthenticated) {
      navigate('/dashboard');
    }
  }, [isAuthenticated, dispatch, navigate]);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLocalError('');

    const { name, email, password, college } = formData;
    if (!name || !email || !password || !college) {
      setLocalError('Please fill in all required fields');
      return;
    }

    try {
      setLocalLoading(true);
      const data = await api.register({
        ...formData,
        githubUsername: formData.githubUsername || formData.github, // Fallback if they write same
      });
      if (data.success) {
        dispatch(loginSuccess({ token: data.token, user: data.user }));
        navigate('/dashboard');
      } else {
        setLocalError(data.message || 'Registration failed');
      }
    } catch (err) {
      setLocalError(err.message || 'Registration error occurred. Please try again.');
    } finally {
      setLocalLoading(false);
    }
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center bg-darkBg px-6 py-12">
      {/* Background blurs */}
      <div className="absolute top-1/4 left-1/3 -z-10 h-72 w-72 rounded-full bg-brand-500/10 blur-[120px] animate-pulse-slow"></div>
      <div className="absolute bottom-1/4 right-1/3 -z-10 h-72 w-72 rounded-full bg-cyanCustom/5 blur-[120px]"></div>

      <div className="w-full max-w-lg animate-slide-up">
        {/* Branding header */}
        <div className="text-center mb-6">
          <Link to="/" className="inline-flex items-center space-x-2.5 mb-2 focus:outline-none">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-tr from-brand-600 to-indigo-500 shadow-neonViolet">
              <span className="font-bold text-white text-lg">C</span>
            </div>
            <span className="text-xl font-bold tracking-tight text-white">
              Code2<span className="text-brand-400">Hire</span>
            </span>
          </Link>
          <h2 className="text-2xl font-bold text-white">Create your account</h2>
          <p className="text-sm text-slate-400 mt-1">Start tracking sheets and measuring progress</p>
        </div>

        {/* Register Card */}
        <div className="glass-panel rounded-2xl p-8">
          {localError && (
            <div className="mb-5 rounded-lg bg-roseCustom/10 border border-roseCustom/20 p-3.5 text-sm text-rose-400">
              {localError}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {/* Name */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Full Name *</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-500">
                    <User size={18} />
                  </span>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="Aditya Sharma"
                    className="glass-input pl-10 w-full"
                    required
                  />
                </div>
              </div>

              {/* Email */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Email Address *</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-500">
                    <Mail size={18} />
                  </span>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="name@college.edu"
                    className="glass-input pl-10 w-full"
                    required
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {/* Password */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Password *</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-500">
                    <KeyRound size={18} />
                  </span>
                  <input
                    type="password"
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    placeholder="••••••••"
                    className="glass-input pl-10 w-full"
                    required
                  />
                </div>
              </div>

              {/* College */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">College Name *</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-500">
                    <School size={18} />
                  </span>
                  <input
                    type="text"
                    name="college"
                    value={formData.college}
                    onChange={handleChange}
                    placeholder="BITS Pilani"
                    className="glass-input pl-10 w-full"
                    required
                  />
                </div>
              </div>
            </div>

            <div className="border-t border-slate-800/40 my-3 pt-3">
              <span className="text-xs font-semibold text-brand-400 uppercase tracking-widest block mb-3">Integrations (Optional)</span>
              
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {/* LeetCode Username */}
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">LeetCode Username</label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-sm font-semibold text-slate-500">LC</span>
                    <input
                      type="text"
                      name="leetcodeUsername"
                      value={formData.leetcodeUsername}
                      onChange={handleChange}
                      placeholder="leetcode_ninja"
                      className="glass-input pl-10 w-full"
                    />
                  </div>
                </div>

                {/* GitHub Username */}
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">GitHub Username</label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-500">
                      <Github size={18} />
                    </span>
                    <input
                      type="text"
                      name="githubUsername"
                      value={formData.githubUsername}
                      onChange={handleChange}
                      placeholder="github_dev"
                      className="glass-input pl-10 w-full"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 mt-4">
                {/* LinkedIn Profile */}
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">LinkedIn URL</label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-500">
                      <Linkedin size={18} />
                    </span>
                    <input
                      type="url"
                      name="linkedin"
                      value={formData.linkedin}
                      onChange={handleChange}
                      placeholder="https://linkedin.com/in/..."
                      className="glass-input pl-10 w-full"
                    />
                  </div>
                </div>

                {/* GitHub URL */}
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">GitHub Profile URL</label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-500">
                      <Github size={18} />
                    </span>
                    <input
                      type="url"
                      name="github"
                      value={formData.github}
                      onChange={handleChange}
                      placeholder="https://github.com/..."
                      className="glass-input pl-10 w-full"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={localLoading}
              className="glass-btn-primary w-full flex items-center justify-center space-x-2 py-3 mt-4 disabled:opacity-50"
            >
              {localLoading ? (
                <>
                  <Loader2 className="animate-spin" size={18} />
                  <span>Creating Account...</span>
                </>
              ) : (
                <>
                  <span>Create Account</span>
                  <ArrowRight size={18} />
                </>
              )}
            </button>
          </form>
        </div>

        {/* Footer */}
        <p className="text-center text-sm text-slate-500 mt-6">
          Already have an account?{' '}
          <Link to="/login" className="font-semibold text-brand-400 hover:text-brand-300 transition-all">
            Sign In
          </Link>
        </p>
      </div>
    </div>
  );
};

export default Register;
