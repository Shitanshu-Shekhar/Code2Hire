import React, { useEffect, useState } from 'react';
import { Plus, Edit, Trash2, Calendar, Link2, X, AlertCircle, RefreshCw, Trophy } from 'lucide-react';
import { api } from '../services/api';
import GlassCard from '../components/GlassCard';
import { CardSkeleton } from '../components/SkeletonLoader';

export const Contests = () => {
  const [loading, setLoading] = useState(true);
  const [contests, setContests] = useState([]);
  
  // Platform filtering
  const [activePlatform, setActivePlatform] = useState('All');

  // Form states
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formError, setFormError] = useState('');
  const [formData, setFormData] = useState({
    title: '',
    platform: 'LeetCode',
    date: '',
    link: ''
  });

  const loadContests = async () => {
    try {
      setLoading(true);
      const res = await api.getContests();
      if (res.success) {
        setContests(res.contests);
      }
    } catch (err) {
      console.error('Failed to load contest schedules:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadContests();
  }, []);

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  // Submit Add/Edit
  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');

    if (!formData.title || !formData.platform || !formData.date) {
      setFormError('Please fill in Title, Platform, and Date/Time');
      return;
    }

    try {
      if (editingId) {
        // Edit Contest
        const res = await api.updateContest(editingId, formData);
        if (res.success) {
          loadContests();
          resetForm();
        }
      } else {
        // Add Contest
        const res = await api.createContest(formData);
        if (res.success) {
          loadContests();
          resetForm();
        }
      }
    } catch (err) {
      setFormError(err.message || 'Error saving contest. Please check inputs.');
    }
  };

  // Delete custom contest
  const handleDelete = async (id) => {
    if (!window.confirm('Delete this custom contest tracker?')) return;
    try {
      const res = await api.deleteContest(id);
      if (res.success) {
        setContests(contests.filter(c => c._id !== id));
      }
    } catch (err) {
      console.error('Failed to delete contest:', err.message);
    }
  };

  // Populate Edit form
  const handleEditClick = (contest) => {
    const localDate = new Date(contest.date).toISOString().slice(0, 16);
    setFormData({
      title: contest.title,
      platform: contest.platform,
      date: localDate,
      link: contest.link || ''
    });
    setEditingId(contest._id);
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const resetForm = () => {
    setFormData({
      title: '',
      platform: 'LeetCode',
      date: '',
      link: ''
    });
    setEditingId(null);
    setShowForm(false);
    setFormError('');
  };

  // Platforms list including GeeksforGeeks
  const platforms = ['All', 'LeetCode', 'Codeforces', 'CodeChef', 'AtCoder', 'GeeksforGeeks'];

  // Apply filtering
  const filteredContests = contests.filter(c => 
    activePlatform === 'All' ? true : c.platform === activePlatform
  );

  // Split into Upcoming and Past History
  const now = new Date();
  const upcomingContests = filteredContests.filter(c => new Date(c.date) >= now);
  const pastContests = filteredContests
    .filter(c => new Date(c.date) < now)
    .sort((a, b) => new Date(b.date) - new Date(a.date)); // Show most recent past contests

  // Time remaining calculator helper
  const getTimeRemaining = (contestDate) => {
    const diff = new Date(contestDate) - now;
    if (diff < 0) return 'Already Started / Finished';

    const minutes = Math.floor(diff / (1000 * 60));
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));

    if (days > 0) {
      return `Starts in ${days} ${days === 1 ? 'day' : 'days'}`;
    }
    if (hours > 0) {
      return `Starts in ${hours} ${hours === 1 ? 'hour' : 'hours'}`;
    }
    return `Starts in ${minutes} ${minutes === 1 ? 'minute' : 'minutes'}`;
  };

  // Styling templates
  const badgeColors = {
    LeetCode: 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20 shadow-yellow-500/5',
    Codeforces: 'bg-brand-500/10 text-brand-400 border-brand-500/20 shadow-brand-500/5',
    CodeChef: 'bg-emeraldCustom/10 text-emeraldCustom border-emeraldCustom/20 shadow-emeraldCustom/5',
    AtCoder: 'bg-roseCustom/10 text-roseCustom border-roseCustom/20 shadow-roseCustom/5',
    GeeksforGeeks: 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20 shadow-indigo-500/5'
  };

  const glowGradients = {
    LeetCode: 'violet',
    Codeforces: 'cyan',
    CodeChef: 'emerald',
    AtCoder: 'violet',
    GeeksforGeeks: 'cyan'
  };

  const renderContestCard = (contest) => {
    const isCustom = !contest.isExternal;
    const remainingLabel = getTimeRemaining(contest.date);
    const isPast = new Date(contest.date) < now;

    const formattedTime = new Date(contest.date).toLocaleString([], {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });

    return (
      <GlassCard
        key={contest._id}
        glow={glowGradients[contest.platform]}
        className="flex flex-col justify-between p-6 min-h-[200px]"
      >
        <div className="space-y-3">
          <div className="flex items-start justify-between space-x-2">
            <span className={`text-xxs font-bold px-2 py-0.5 border rounded-full ${badgeColors[contest.platform] || badgeColors.LeetCode}`}>
              {contest.platform}
            </span>
            
            <span className={`text-xxs font-bold px-2.5 py-0.5 rounded-full ${
              isPast ? 'bg-slate-900 text-slate-500 border border-slate-800/40' : 'bg-brand-500/15 text-brand-300'
            }`}>
              {isPast ? 'Finished' : remainingLabel}
            </span>
          </div>

          <h3 className="text-base font-bold text-white line-clamp-2 leading-snug">{contest.title}</h3>
        </div>

        <div className="border-t border-slate-800/60 pt-4 mt-6 flex items-center justify-between">
          <div className="flex items-center space-x-1.5 text-slate-500">
            <Calendar size={14} />
            <span className="text-xxs font-semibold">{formattedTime}</span>
          </div>

          <div className="flex items-center space-x-2.5">
            {contest.link && (
              <a
                href={contest.link}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-lg p-1.5 text-slate-400 bg-slate-800/40 hover:bg-slate-800 hover:text-white transition-all flex items-center space-x-1 text-xxs font-semibold"
                title="Go to Registration"
              >
                <Link2 size={13} />
                {!isPast && <span>Register</span>}
              </a>
            )}

            {isCustom && !isPast && (
              <>
                <button
                  onClick={() => handleEditClick(contest)}
                  className="rounded-lg p-1.5 text-slate-400 bg-slate-800/40 hover:bg-slate-800 hover:text-brand-400 transition-all"
                  title="Edit Custom Contest"
                >
                  <Trash2 size={14} className="hidden" /> {/* just standard visual edit */}
                  <Plus size={14} className="hidden" />
                  <span>Edit</span>
                </button>
                <button
                  onClick={() => handleDelete(contest._id)}
                  className="rounded-lg p-1.5 text-slate-400 bg-roseCustom/10 hover:bg-roseCustom hover:text-white transition-all"
                  title="Delete Contest"
                >
                  <Trash2 size={14} />
                </button>
              </>
            )}
          </div>
        </div>
      </GlassCard>
    );
  };

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Header section */}
      <div className="flex flex-col justify-between space-y-4 sm:flex-row sm:items-center sm:space-y-0">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-white md:text-3xl">
            Contest Calendar
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Track competitive coding schedules across platforms. Schedule custom college mock tests.
          </p>
        </div>

        <div className="flex items-center space-x-3 self-start sm:self-auto">
          <button
            onClick={loadContests}
            className="glass-btn-secondary flex items-center space-x-2 py-2.5 text-xs"
          >
            <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
            <span>Sync Live Schedule</span>
          </button>
          
          {!showForm && (
            <button
              onClick={() => setShowForm(true)}
              className="glass-btn-primary flex items-center space-x-2 py-2.5 text-xs shadow-none"
            >
              <Plus size={16} />
              <span>Schedule Contest</span>
            </button>
          )}
        </div>
      </div>

      {/* Form Collapsible Box */}
      {showForm && (
        <GlassCard className="border-l-4 border-l-brand-500 animate-slide-up">
          <div className="flex items-center justify-between border-b border-slate-800/80 pb-3 mb-5">
            <h2 className="text-sm font-bold text-white uppercase tracking-wider">
              {editingId ? 'Edit Contest Tracker' : 'Schedule Custom Mock/Test'}
            </h2>
            <button onClick={resetForm} className="text-slate-400 hover:text-white">
              <X size={18} />
            </button>
          </div>

          {formError && (
            <div className="mb-4 rounded-lg bg-roseCustom/10 border border-roseCustom/20 p-3.5 text-sm text-rose-400">
              {formError}
            </div>
          )}

          <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-4 items-end">
            <div className="space-y-1.5 col-span-1 sm:col-span-2">
              <label className="text-xxs font-semibold text-slate-400 uppercase tracking-wider">Contest Title *</label>
              <input
                type="text"
                name="title"
                value={formData.title}
                onChange={handleInputChange}
                placeholder="Weekly Contest 420 / College Placement Mock"
                className="glass-input w-full"
                required
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xxs font-semibold text-slate-400 uppercase tracking-wider">Platform *</label>
              <select
                name="platform"
                value={formData.platform}
                onChange={handleInputChange}
                className="glass-input w-full bg-slate-900 cursor-pointer"
              >
                <option value="LeetCode">LeetCode</option>
                <option value="Codeforces">Codeforces</option>
                <option value="CodeChef">CodeChef</option>
                <option value="AtCoder">AtCoder</option>
                <option value="GeeksforGeeks">GeeksforGeeks</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-xxs font-semibold text-slate-400 uppercase tracking-wider">Date & Time *</label>
              <input
                type="datetime-local"
                name="date"
                value={formData.date}
                onChange={handleInputChange}
                className="glass-input w-full text-slate-300"
                required
              />
            </div>

            <div className="space-y-1.5 col-span-1 sm:col-span-2 md:col-span-3">
              <label className="text-xxs font-semibold text-slate-400 uppercase tracking-wider">Contest Link URL</label>
              <input
                type="url"
                name="link"
                value={formData.link}
                onChange={handleInputChange}
                placeholder="https://leetcode.com/contest/..."
                className="glass-input w-full"
              />
            </div>

            <div className="flex space-x-3 w-full justify-end">
              <button
                type="button"
                onClick={resetForm}
                className="glass-btn-secondary py-2.5 px-4 text-xs flex-1 sm:flex-none"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="glass-btn-primary py-2.5 px-5 text-xs shadow-none flex-1 sm:flex-none"
              >
                {editingId ? 'Update' : 'Schedule'}
              </button>
            </div>
          </form>
        </GlassCard>
      )}

      {/* Platforms Filter Bar */}
      <div className="flex flex-wrap gap-2.5 border-b border-slate-800/80 pb-px">
        {platforms.map((plat) => (
          <button
            key={plat}
            onClick={() => setActivePlatform(plat)}
            className={`pb-3.5 text-sm font-bold border-b-2 transition-all px-4 ${
              activePlatform === plat
                ? 'border-brand-500 text-brand-400 font-extrabold'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            {plat}
          </button>
        ))}
      </div>

      {/* Sections: Upcoming vs History */}
      {loading ? (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          <CardSkeleton /><CardSkeleton /><CardSkeleton />
        </div>
      ) : (
        <div className="space-y-8">
          
          {/* Upcoming Section */}
          <div className="space-y-4">
            <h2 className="text-sm font-bold text-slate-400 uppercase tracking-widest flex items-center space-x-2">
              <span className="h-2 w-2 rounded-full bg-brand-500 animate-pulse"></span>
              <span>Upcoming Coding Rounds</span>
            </h2>

            {upcomingContests.length === 0 ? (
              <div className="glass-panel rounded-2xl p-10 text-center text-slate-500 text-xs">
                <span>No upcoming contests scheduled.</span>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {upcomingContests.map(renderContestCard)}
              </div>
            )}
          </div>

          {/* Past History Section */}
          <div className="space-y-4 border-t border-slate-800/40 pt-8">
            <h2 className="text-sm font-bold text-slate-500 uppercase tracking-widest flex items-center space-x-2">
              <Trophy size={14} />
              <span>Contest History & Archives</span>
            </h2>

            {pastContests.length === 0 ? (
              <div className="glass-panel rounded-2xl p-8 text-center text-slate-650 text-xs">
                <span>No contest history recorded.</span>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 opacity-70 hover:opacity-90 transition-opacity">
                {pastContests.slice(0, 6).map(renderContestCard)}
              </div>
            )}
          </div>

        </div>
      )}
    </div>
  );
};

export default Contests;
