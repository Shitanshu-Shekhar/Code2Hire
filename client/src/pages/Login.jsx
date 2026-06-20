import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, Link } from 'react-router-dom';
import { api } from '../services/api';
import { loginSuccess, setError, clearError } from '../redux/authSlice';
import { KeyRound, Mail, Loader2, ArrowRight } from 'lucide-react';

export const Login = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { error, isAuthenticated } = useSelector((state) => state.auth);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [localLoading, setLocalLoading] = useState(false);
  const [localError, setLocalError] = useState('');

  // Clear errors on load
  useEffect(() => {
    dispatch(clearError());
    if (isAuthenticated) {
      navigate('/dashboard');
    }
  }, [isAuthenticated, dispatch, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLocalError('');
    if (!email || !password) {
      setLocalError('Please fill in all fields');
      return;
    }

    try {
      setLocalLoading(true);
      const data = await api.login({ email, password });
      if (data.success) {
        dispatch(loginSuccess({ token: data.token, user: data.user }));
        navigate('/dashboard');
      } else {
        setLocalError(data.message || 'Login failed');
      }
    } catch (err) {
      setLocalError(err.message || 'Incorrect credentials or database server offline.');
    } finally {
      setLocalLoading(false);
    }
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center bg-darkBg px-6 py-12">
      {/* Background neon blurs */}
      <div className="absolute top-1/4 left-1/3 -z-10 h-72 w-72 rounded-full bg-brand-500/10 blur-[120px] animate-pulse-slow"></div>
      <div className="absolute bottom-1/4 right-1/3 -z-10 h-72 w-72 rounded-full bg-cyanCustom/5 blur-[120px]"></div>

      <div className="w-full max-w-md animate-slide-up">
        {/* Branding header */}
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center space-x-2.5 mb-3 focus:outline-none">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-tr from-brand-600 to-indigo-500 shadow-neonViolet">
              <span className="font-bold text-white text-lg">C</span>
            </div>
            <span className="text-xl font-bold tracking-tight text-white">
              Code2<span className="text-brand-400">Hire</span>
            </span>
          </Link>
          <h2 className="text-2xl font-bold text-white">Welcome back</h2>
          <p className="text-sm text-slate-400 mt-1">Sign in to resume tracking placement milestones</p>
        </div>

        {/* Login Glass Card */}
        <div className="glass-panel rounded-2xl p-8">
          {/* Messages */}
          {localError && (
            <div className="mb-5 rounded-lg bg-roseCustom/10 border border-roseCustom/20 p-3.5 text-sm text-rose-400">
              {localError}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Email field */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Email Address</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-500">
                  <Mail size={18} />
                </span>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@college.edu"
                  className="glass-input pl-10 w-full"
                  required
                />
              </div>
            </div>

            {/* Password field */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Password</label>
                <Link to="/forgot-password" className="text-xs font-medium text-brand-400 hover:text-brand-300 transition-all">
                  Forgot?
                </Link>
              </div>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-500">
                  <KeyRound size={18} />
                </span>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="glass-input pl-10 w-full"
                  required
                />
              </div>
            </div>

            {/* Submit button */}
            <button
              type="submit"
              disabled={localLoading}
              className="glass-btn-primary w-full flex items-center justify-center space-x-2 py-3 mt-6 disabled:opacity-50"
            >
              {localLoading ? (
                <>
                  <Loader2 className="animate-spin" size={18} />
                  <span>Signing In...</span>
                </>
              ) : (
                <>
                  <span>Sign In</span>
                  <ArrowRight size={18} />
                </>
              )}
            </button>
          </form>
        </div>

        {/* Footer links */}
        <p className="text-center text-sm text-slate-500 mt-6">
          Don't have an account?{' '}
          <Link to="/register" className="font-semibold text-brand-400 hover:text-brand-300 transition-all">
            Sign Up
          </Link>
        </p>
      </div>
    </div>
  );
};

export default Login;
