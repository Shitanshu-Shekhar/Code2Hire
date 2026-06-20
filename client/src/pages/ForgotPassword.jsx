import React, { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { api } from '../services/api';
import { Mail, KeyRound, Loader2, ArrowLeft, CheckCircle2 } from 'lucide-react';

export const ForgotPassword = () => {
  const { token } = useParams(); // Reset token from URL
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  const handleForgotPassword = async (e) => {
    e.preventDefault();
    setErrorMessage('');
    setSuccessMessage('');

    if (!email) {
      setErrorMessage('Please enter your email address');
      return;
    }

    try {
      setLoading(true);
      const data = await api.forgotPassword({ email });
      if (data.success) {
        setSuccessMessage(data.message || 'Password reset link sent to your email.');
      } else {
        setErrorMessage(data.message || 'Failed to send reset link');
      }
    } catch (err) {
      setErrorMessage(err.message || 'Email not found or API server offline.');
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    setErrorMessage('');
    setSuccessMessage('');

    if (!password || !confirmPassword) {
      setErrorMessage('Please fill in all fields');
      return;
    }

    if (password !== confirmPassword) {
      setErrorMessage('Passwords do not match');
      return;
    }

    try {
      setLoading(true);
      const data = await api.resetPassword(token, { password });
      if (data.success) {
        setSuccessMessage('Password reset successful! Redirecting to login...');
        setTimeout(() => {
          navigate('/login');
        }, 2500);
      } else {
        setErrorMessage(data.message || 'Password reset failed');
      }
    } catch (err) {
      setErrorMessage(err.message || 'Reset link expired or invalid.');
    } finally {
      setLoading(false);
    }
  };

  const isResetMode = !!token;

  return (
    <div className="relative flex min-h-screen items-center justify-center bg-darkBg px-6 py-12">
      {/* Background blurs */}
      <div className="absolute top-1/4 left-1/3 -z-10 h-72 w-72 rounded-full bg-brand-500/10 blur-[120px] animate-pulse-slow"></div>
      <div className="absolute bottom-1/4 right-1/3 -z-10 h-72 w-72 rounded-full bg-cyanCustom/5 blur-[120px]"></div>

      <div className="w-full max-w-md animate-slide-up">
        {/* Branding header */}
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center space-x-2.5 mb-3 focus:outline-none">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-tr from-brand-600 to-indigo-500">
              <span className="font-bold text-white text-lg">C</span>
            </div>
            <span className="text-xl font-bold tracking-tight text-white">
              Code2<span className="text-brand-400">Hire</span>
            </span>
          </Link>
          <h2 className="text-2xl font-bold text-white">
            {isResetMode ? 'Reset password' : 'Forgot password'}
          </h2>
          <p className="text-sm text-slate-400 mt-1">
            {isResetMode
              ? 'Enter and confirm your new secure password'
              : 'Enter email to receive reset code in logs/mailbox'}
          </p>
        </div>

        {/* Card */}
        <div className="glass-panel rounded-2xl p-8">
          {errorMessage && (
            <div className="mb-5 rounded-lg bg-roseCustom/10 border border-roseCustom/20 p-3.5 text-sm text-rose-400">
              {errorMessage}
            </div>
          )}

          {successMessage ? (
            <div className="text-center py-4 space-y-4">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emeraldCustom/10 text-emeraldCustom">
                <CheckCircle2 size={30} />
              </div>
              <p className="text-sm text-slate-300 font-medium px-2">{successMessage}</p>
              {!isResetMode && (
                <Link
                  to="/login"
                  className="glass-btn-secondary inline-flex items-center space-x-2 text-xs py-2 px-4"
                >
                  <ArrowLeft size={14} />
                  <span>Back to Sign In</span>
                </Link>
              )}
            </div>
          ) : (
            <form onSubmit={isResetMode ? handleResetPassword : handleForgotPassword} className="space-y-5">
              {!isResetMode ? (
                /* Forgot Password Form */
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
              ) : (
                /* Reset Password Form */
                <>
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">New Password</label>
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

                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Confirm Password</label>
                    <div className="relative">
                      <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-500">
                        <KeyRound size={18} />
                      </span>
                      <input
                        type="password"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder="••••••••"
                        className="glass-input pl-10 w-full"
                        required
                      />
                    </div>
                  </div>
                </>
              )}

              {/* Submit */}
              <button
                type="submit"
                disabled={loading}
                className="glass-btn-primary w-full flex items-center justify-center space-x-2 py-3 mt-4 disabled:opacity-50"
              >
                {loading ? (
                  <>
                    <Loader2 className="animate-spin" size={18} />
                    <span>Processing...</span>
                  </>
                ) : (
                  <span>{isResetMode ? 'Change Password' : 'Send Reset Link'}</span>
                )}
              </button>
            </form>
          )}
        </div>

        {/* Back Link */}
        {!successMessage && (
          <p className="text-center text-sm mt-6">
            <Link
              to="/login"
              className="inline-flex items-center space-x-2 font-semibold text-slate-400 hover:text-slate-200 transition-all"
            >
              <ArrowLeft size={16} />
              <span>Back to login</span>
            </Link>
          </p>
        )}
      </div>
    </div>
  );
};

export default ForgotPassword;
