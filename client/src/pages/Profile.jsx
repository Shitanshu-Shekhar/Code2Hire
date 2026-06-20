import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Flame, Trophy, KeyRound, User, School, Github, Linkedin, ShieldAlert, CheckCircle, Code } from 'lucide-react';
import { api } from '../services/api';
import { updateUser } from '../redux/authSlice';
import GlassCard from '../components/GlassCard';

export const Profile = () => {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);

  // Edit details form
  const [profileForm, setProfileForm] = useState({
    name: user?.name || '',
    college: user?.college || '',
    github: user?.github || '',
    linkedin: user?.linkedin || '',
    leetcodeUsername: user?.leetcodeUsername || '',
    githubUsername: user?.githubUsername || '',
    dailyGoal: user?.dailyGoal || 3,
  });

  // Password update form
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });

  // Integration stats
  const [leetcodeStats, setLeetcodeStats] = useState(null);
  const [githubProfile, setGithubProfile] = useState(null);
  const [loadingLC, setLoadingLC] = useState(false);
  const [loadingGH, setLoadingGH] = useState(false);

  // Feedback states
  const [profileMsg, setProfileMsg] = useState({ type: '', text: '' });
  const [passMsg, setPassMsg] = useState({ type: '', text: '' });
  const [totalSolvedCount, setTotalSolvedCount] = useState(0);

  // Sync state with user Redux store changes
  useEffect(() => {
    if (user) {
      setProfileForm({
        name: user.name || '',
        college: user.college || '',
        github: user.github || '',
        linkedin: user.linkedin || '',
        leetcodeUsername: user.leetcodeUsername || '',
        githubUsername: user.githubUsername || '',
        dailyGoal: user.dailyGoal || 3,
      });

      // Load total solves count to compute badges
      api.getProgress().then((res) => {
        if (res.success) setTotalSolvedCount(res.progress.length);
      }).catch(err => console.error(err));
    }
  }, [user]);

  // Load LeetCode and GitHub stats on mount or username updates
  useEffect(() => {
    const fetchIntegrations = async () => {
      if (user?.leetcodeUsername) {
        try {
          setLoadingLC(true);
          const data = await api.getLeetCodeStats(user.leetcodeUsername);
          if (data.success) setLeetcodeStats(data.solvedStats);
        } catch (e) {
          console.error(e);
        } finally {
          setLoadingLC(false);
        }
      } else {
        setLeetcodeStats(null);
      }

      if (user?.githubUsername) {
        try {
          setLoadingGH(true);
          const data = await api.getGitHubProfile(user.githubUsername);
          if (data.success) setGithubProfile(data);
        } catch (e) {
          console.error(e);
        } finally {
          setLoadingGH(false);
        }
      } else {
        setGithubProfile(null);
      }
    };

    if (user) fetchIntegrations();
  }, [user?.leetcodeUsername, user?.githubUsername]);

  const handleProfileChange = (e) => {
    setProfileForm({
      ...profileForm,
      [e.target.name]: e.target.value,
    });
  };

  const handlePasswordChange = (e) => {
    setPasswordForm({
      ...passwordForm,
      [e.target.name]: e.target.value,
    });
  };

  // Submit Profile update
  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    setProfileMsg({ type: '', text: '' });

    try {
      const res = await api.updateProfile(profileForm);
      if (res.success) {
        dispatch(updateUser(res.user));
        setProfileMsg({ type: 'success', text: 'Profile details updated successfully!' });
      }
    } catch (err) {
      setProfileMsg({ type: 'error', text: err.message || 'Update failed' });
    }
  };

  // Submit Password update
  const handleUpdatePassword = async (e) => {
    e.preventDefault();
    setPassMsg({ type: '', text: '' });

    const { currentPassword, newPassword, confirmPassword } = passwordForm;

    if (!currentPassword || !newPassword || !confirmPassword) {
      setPassMsg({ type: 'error', text: 'Please fill in all fields' });
      return;
    }

    if (newPassword !== confirmPassword) {
      setPassMsg({ type: 'error', text: 'New passwords do not match' });
      return;
    }

    try {
      const res = await api.updatePassword({ currentPassword, newPassword });
      if (res.success) {
        setPassMsg({ type: 'success', text: 'Password changed successfully!' });
        setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
      }
    } catch (err) {
      setPassMsg({ type: 'error', text: err.message || 'Password update failed' });
    }
  };

  // Badge unlock checks
  const streak = user?.streak || 0;
  const badges = [
    {
      id: 'streak7',
      title: '7-Day Consistency',
      desc: 'Maintained 7 consecutive preparation days',
      icon: Flame,
      unlocked: streak >= 7,
      color: 'text-amber-500 bg-amber-500/10 border-amber-500/20 shadow-amber-500/5',
    },
    {
      id: 'streak30',
      title: '30-Day Grind',
      desc: 'Maintained 30 consecutive preparation days',
      icon: Flame,
      unlocked: streak >= 30,
      color: 'text-orange-500 bg-orange-500/10 border-orange-500/20 shadow-orange-500/5',
    },
    {
      id: 'solves100',
      title: '100 Problems solved',
      desc: 'Completed 100 problems on sheets tracker',
      icon: Trophy,
      unlocked: totalSolvedCount >= 100,
      color: 'text-emeraldCustom bg-emeraldCustom/10 border-emeraldCustom/20 shadow-emeraldCustom/5',
    },
    {
      id: 'solves500',
      title: '500 Problems solved',
      desc: 'Completed 500 problems on sheets tracker',
      icon: Trophy,
      unlocked: totalSolvedCount >= 500,
      color: 'text-brand-400 bg-brand-500/10 border-brand-500/20 shadow-brand-500/5',
    },
  ];

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-white md:text-3xl">
          Profile Settings
        </h1>
        <p className="text-sm text-slate-400 mt-1">
          Manage your personal details, profile integrations, and check your preparation milestone achievements.
        </p>
      </div>

      {/* Grid panels */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Left Side: General Profile Card & Achievements */}
        <div className="lg:col-span-2 space-y-6">
          {/* Profile Form */}
          <GlassCard>
            <div className="border-b border-slate-800/60 pb-3 mb-5">
              <h3 className="text-sm font-bold text-white flex items-center space-x-2">
                <User size={16} className="text-brand-400" />
                <span>Account Specifications</span>
              </h3>
            </div>

            {profileMsg.text && (
              <div className={`mb-5 rounded-lg p-3 text-xs border ${
                profileMsg.type === 'success' 
                  ? 'bg-emeraldCustom/10 border-emeraldCustom/20 text-emerald-400' 
                  : 'bg-roseCustom/10 border-roseCustom/20 text-rose-400'
              }`}>
                {profileMsg.text}
              </div>
            )}

            <form onSubmit={handleUpdateProfile} className="space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {/* Name */}
                <div className="space-y-1.5">
                  <label className="text-xxs font-semibold text-slate-400 uppercase tracking-wider">Full Name</label>
                  <input
                    type="text"
                    name="name"
                    value={profileForm.name}
                    onChange={handleProfileChange}
                    className="glass-input text-xs w-full"
                    required
                  />
                </div>

                {/* College */}
                <div className="space-y-1.5">
                  <label className="text-xxs font-semibold text-slate-400 uppercase tracking-wider">College</label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-500">
                      <School size={14} />
                    </span>
                    <input
                      type="text"
                      name="college"
                      value={profileForm.college}
                      onChange={handleProfileChange}
                      className="glass-input pl-9 text-xs w-full"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {/* LeetCode */}
                <div className="space-y-1.5">
                  <label className="text-xxs font-semibold text-slate-400 uppercase tracking-wider">LeetCode Username</label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-xs font-semibold text-slate-500">LC</span>
                    <input
                      type="text"
                      name="leetcodeUsername"
                      value={profileForm.leetcodeUsername}
                      onChange={handleProfileChange}
                      className="glass-input pl-9 text-xs w-full"
                      placeholder="leetcode_id"
                    />
                  </div>
                </div>

                {/* GitHub Username */}
                <div className="space-y-1.5">
                  <label className="text-xxs font-semibold text-slate-400 uppercase tracking-wider">GitHub Username</label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-500">
                      <Github size={14} />
                    </span>
                    <input
                      type="text"
                      name="githubUsername"
                      value={profileForm.githubUsername}
                      onChange={handleProfileChange}
                      className="glass-input pl-9 text-xs w-full"
                      placeholder="github_id"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {/* LinkedIn Link */}
                <div className="space-y-1.5">
                  <label className="text-xxs font-semibold text-slate-400 uppercase tracking-wider">LinkedIn URL</label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-500">
                      <Linkedin size={14} />
                    </span>
                    <input
                      type="url"
                      name="linkedin"
                      value={profileForm.linkedin}
                      onChange={handleProfileChange}
                      className="glass-input pl-9 text-xs w-full"
                    />
                  </div>
                </div>

                {/* Daily Goal target */}
                <div className="space-y-1.5">
                  <label className="text-xxs font-semibold text-slate-400 uppercase tracking-wider">Daily Problems Target</label>
                  <input
                    type="number"
                    name="dailyGoal"
                    value={profileForm.dailyGoal}
                    onChange={handleProfileChange}
                    min="1"
                    max="20"
                    className="glass-input text-xs w-full"
                  />
                </div>
              </div>

              <div className="flex justify-end pt-3">
                <button type="submit" className="glass-btn-primary py-2 px-5 text-xs shadow-none">
                  Update Settings
                </button>
              </div>
            </form>
          </GlassCard>

          {/* Achievement Badges Grid */}
          <GlassCard>
            <div className="border-b border-slate-800/60 pb-3 mb-5">
              <h3 className="text-sm font-bold text-white flex items-center space-x-2">
                <Trophy size={16} className="text-yellow-400" />
                <span>Earned Accomplishments</span>
              </h3>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {badges.map((b) => {
                const Icon = b.icon;
                return (
                  <div
                    key={b.id}
                    className={`flex items-center space-x-3.5 p-4 rounded-xl border transition-all ${
                      b.unlocked 
                        ? `${b.color}`
                        : 'bg-slate-900/10 border-slate-900 text-slate-600'
                    }`}
                  >
                    <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${
                      b.unlocked ? 'bg-current bg-opacity-10' : 'bg-slate-800/20 text-slate-700'
                    }`}>
                      <Icon size={20} className={b.unlocked ? '' : 'text-slate-700'} />
                    </div>
                    <div className="space-y-0.5">
                      <p className={`text-xs font-bold ${b.unlocked ? 'text-slate-200' : 'text-slate-600'}`}>
                        {b.title}
                      </p>
                      <p className="text-3xs text-slate-500 font-semibold leading-none">{b.desc}</p>
                      {b.unlocked ? (
                        <span className="text-5xs font-bold uppercase text-emeraldCustom bg-emeraldCustom/5 border border-emeraldCustom/15 rounded px-1 tracking-wider inline-block mt-1">Unlocked</span>
                      ) : (
                        <span className="text-5xs font-bold uppercase text-slate-600 bg-slate-800/10 border border-slate-800/20 rounded px-1 tracking-wider inline-block mt-1">Locked</span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </GlassCard>
        </div>

        {/* Right Side: Passwords and Integrations details */}
        <div className="space-y-6">
          {/* Password Reset */}
          <GlassCard>
            <div className="border-b border-slate-800/60 pb-3 mb-5">
              <h3 className="text-sm font-bold text-white flex items-center space-x-2">
                <KeyRound size={16} className="text-roseCustom" />
                <span>Security Settings</span>
              </h3>
            </div>

            {passMsg.text && (
              <div className={`mb-4 rounded-lg p-2.5 text-xs border ${
                passMsg.type === 'success' 
                  ? 'bg-emeraldCustom/10 border-emeraldCustom/20 text-emerald-400' 
                  : 'bg-roseCustom/10 border-roseCustom/20 text-rose-400'
              }`}>
                {passMsg.text}
              </div>
            )}

            <form onSubmit={handleUpdatePassword} className="space-y-3.5">
              <div className="space-y-1.5">
                <label className="text-xxs font-semibold text-slate-400 uppercase tracking-wider">Current Password</label>
                <input
                  type="password"
                  name="currentPassword"
                  value={passwordForm.currentPassword}
                  onChange={handlePasswordChange}
                  className="glass-input text-xs w-full py-2"
                  placeholder="••••••••"
                  required
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xxs font-semibold text-slate-400 uppercase tracking-wider">New Password</label>
                <input
                  type="password"
                  name="newPassword"
                  value={passwordForm.newPassword}
                  onChange={handlePasswordChange}
                  className="glass-input text-xs w-full py-2"
                  placeholder="••••••••"
                  required
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xxs font-semibold text-slate-400 uppercase tracking-wider">Confirm Password</label>
                <input
                  type="password"
                  name="confirmPassword"
                  value={passwordForm.confirmPassword}
                  onChange={handlePasswordChange}
                  className="glass-input text-xs w-full py-2"
                  placeholder="••••••••"
                  required
                />
              </div>

              <button type="submit" className="glass-btn-primary w-full py-2.5 text-xs shadow-none">
                Change Password
              </button>
            </form>
          </GlassCard>

          {/* Integration card: LeetCode profile info */}
          <GlassCard>
            <div className="border-b border-slate-800/60 pb-3 mb-4 flex items-center justify-between">
              <h3 className="text-sm font-bold text-white flex items-center space-x-2">
                <Code size={16} className="text-yellow-500" />
                <span>LeetCode Dynamic Stats</span>
              </h3>
            </div>

            {loadingLC ? (
              <div className="text-center py-4 text-xs text-slate-500">Syncing user scores...</div>
            ) : leetcodeStats ? (
              <div className="space-y-3">
                <div className="flex justify-between items-center text-xs">
                  <span className="text-slate-400">Username:</span>
                  <span className="font-bold text-white">{user.leetcodeUsername}</span>
                </div>
                <hr className="border-slate-800/60" />
                <div className="grid grid-cols-2 gap-2 text-center">
                  <div className="bg-slate-900/40 p-2.5 rounded-xl border border-slate-800/40">
                    <p className="text-xxs font-bold text-slate-500 uppercase">Total Solved</p>
                    <p className="text-base font-extrabold text-white mt-0.5">{leetcodeStats.all}</p>
                  </div>
                  <div className="bg-slate-900/40 p-2.5 rounded-xl border border-slate-800/40">
                    <p className="text-xxs font-bold text-emeraldCustom uppercase">Easy</p>
                    <p className="text-base font-extrabold text-emeraldCustom mt-0.5">{leetcodeStats.easy}</p>
                  </div>
                  <div className="bg-slate-900/40 p-2.5 rounded-xl border border-slate-800/40">
                    <p className="text-xxs font-bold text-yellow-400 uppercase">Medium</p>
                    <p className="text-base font-extrabold text-yellow-400 mt-0.5">{leetcodeStats.medium}</p>
                  </div>
                  <div className="bg-slate-900/40 p-2.5 rounded-xl border border-slate-800/40">
                    <p className="text-xxs font-bold text-roseCustom uppercase">Hard</p>
                    <p className="text-base font-extrabold text-roseCustom mt-0.5">{leetcodeStats.hard}</p>
                  </div>
                </div>
              </div>
            ) : (
              <div className="rounded-xl border border-dashed border-slate-800 p-4 text-center text-slate-600 text-xs flex flex-col items-center space-y-1">
                <ShieldAlert size={18} />
                <span>No LeetCode sync config. Add LC username in account specs.</span>
              </div>
            )}
          </GlassCard>

          {/* Integration card: GitHub Repos list */}
          <GlassCard>
            <div className="border-b border-slate-800/60 pb-3 mb-4">
              <h3 className="text-sm font-bold text-white flex items-center space-x-2">
                <Github size={16} className="text-slate-300" />
                <span>GitHub Repos Sync</span>
              </h3>
            </div>

            {loadingGH ? (
              <div className="text-center py-4 text-xs text-slate-500">Loading github profile...</div>
            ) : githubProfile ? (
              <div className="space-y-4">
                <div className="flex items-center space-x-3">
                  <img
                    src={githubProfile.avatarUrl}
                    alt="avatar"
                    className="h-10 w-10 rounded-full border border-slate-700"
                  />
                  <div className="truncate">
                    <p className="text-xs font-bold text-white">{githubProfile.username}</p>
                    <p className="text-3xs text-slate-500 truncate">{githubProfile.bio}</p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 text-center text-xxs font-bold text-slate-400">
                  <div className="bg-slate-900/40 py-1.5 rounded-lg border border-slate-800/40">
                    Repos: {githubProfile.publicRepos}
                  </div>
                  <div className="bg-slate-900/40 py-1.5 rounded-lg border border-slate-800/40">
                    Followers: {githubProfile.followers}
                  </div>
                </div>

                <div className="space-y-2">
                  <p className="text-xxs font-bold text-slate-500 uppercase tracking-widest">Recent Repositories</p>
                  {githubProfile.repos?.slice(0, 2).map((repo) => (
                    <div key={repo.name} className="flex flex-col p-2 bg-slate-950/20 border border-slate-900 rounded-lg justify-between">
                      <a
                        href={repo.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xxs font-bold text-brand-400 hover:text-brand-300 truncate"
                      >
                        {repo.name}
                      </a>
                      <span className="text-3xs text-slate-600 truncate mt-1">{repo.description}</span>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="rounded-xl border border-dashed border-slate-800 p-4 text-center text-slate-600 text-xs flex flex-col items-center space-y-1">
                <ShieldAlert size={18} />
                <span>No GitHub sync config. Add GH username in account specs.</span>
              </div>
            )}
          </GlassCard>
        </div>

      </div>

    </div>
  );
};

export default Profile;
