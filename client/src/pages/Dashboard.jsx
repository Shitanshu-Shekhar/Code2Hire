import React, { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { 
  AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar 
} from 'recharts';
import { 
  Flame, Award, CheckCircle, Calendar, ArrowRight, TrendingUp, Sparkles, BookOpen, Code2 
} from 'lucide-react';
import { api } from '../services/api';
import GlassCard from '../components/GlassCard';
import { CardSkeleton, ChartSkeleton } from '../components/SkeletonLoader';

export const Dashboard = () => {
  const { user } = useSelector((state) => state.auth);
  const [loading, setLoading] = useState(true);
  const [progressData, setProgressData] = useState([]);
  const [contests, setContests] = useState([]);

  useEffect(() => {
    const loadDashboardData = async () => {
      try {
        setLoading(true);
        const [progressRes, contestsRes] = await Promise.all([
          api.getProgress(),
          api.getContests()
        ]);
        if (progressRes.success) setProgressData(progressRes.progress);
        if (contestsRes.success) setContests(contestsRes.contests);
      } catch (err) {
        console.error('Failed to load dashboard data:', err);
      } finally {
        setLoading(false);
      }
    };
    loadDashboardData();
  }, []);

  // Compute stats from progress data
  const totalSolved = progressData.length;
  
  const difficultyStats = progressData.reduce(
    (acc, curr) => {
      const diff = curr.problemId?.difficulty;
      if (diff === 'Easy') acc.easy += 1;
      if (diff === 'Medium') acc.medium += 1;
      if (diff === 'Hard') acc.hard += 1;
      return acc;
    },
    { easy: 0, medium: 0, hard: 0 }
  );

  const difficultyChartData = [
    { name: 'Easy', value: difficultyStats.easy, color: '#10b981' },
    { name: 'Medium', value: difficultyStats.medium, color: '#eab308' },
    { name: 'Hard', value: difficultyStats.hard, color: '#f43f5e' }
  ].filter(d => d.value > 0);

  // Solved today
  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);
  const solvedTodayCount = progressData.filter(p => new Date(p.completedAt) >= todayStart).length;
  const dailyGoalPercent = user ? Math.min(100, Math.round((solvedTodayCount / (user.dailyGoal || 3)) * 100)) : 0;

  // Solved this week (last 7 days)
  const oneWeekAgo = new Date();
  oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
  const solvedThisWeekCount = progressData.filter(p => new Date(p.completedAt) >= oneWeekAgo).length;

  // Solved this month (last 30 days)
  const oneMonthAgo = new Date();
  oneMonthAgo.setDate(oneMonthAgo.getDate() - 30);
  const solvedThisMonthCount = progressData.filter(p => new Date(p.completedAt) >= oneMonthAgo).length;

  // Prepare weekly trend data (Last 7 days)
  const getWeeklyTrend = () => {
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const trend = [];
    
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      d.setHours(0,0,0,0);
      
      const dayName = days[d.getDay()];
      const dayEnd = new Date(d);
      dayEnd.setHours(23,59,59,999);
      
      const count = progressData.filter(p => {
        const cDate = new Date(p.completedAt);
        return cDate >= d && cDate <= dayEnd;
      }).length;
      
      trend.push({ name: dayName, Solved: count });
    }
    return trend;
  };
  const weeklyTrendData = getWeeklyTrend();

  // Prepare Topic-wise Radar Chart
  const getTopicData = () => {
    const topics = {};
    progressData.forEach(p => {
      const topic = p.problemId?.topic || 'Others';
      topics[topic] = (topics[topic] || 0) + 1;
    });

    return Object.keys(topics).map(topic => ({
      subject: topic,
      Count: topics[topic],
      fullMark: 15
    })).slice(0, 7); // Limit to top 7 topics
  };
  const topicData = getTopicData();

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          <CardSkeleton /><CardSkeleton /><CardSkeleton /><CardSkeleton />
        </div>
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <ChartSkeleton className="lg:col-span-2" /><ChartSkeleton />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Welcome banner */}
      <div className="flex flex-col justify-between space-y-4 md:flex-row md:items-center md:space-y-0">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-white md:text-3xl font-sans">
            Hey, {user?.name || 'Developer'} 👋
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Ready to secure your dream offer? Here is your preparation status.
          </p>
        </div>

        <Link
          to="/sheets"
          className="glass-btn-primary flex items-center justify-center space-x-2 py-2.5 self-start md:self-auto"
        >
          <span>Solve Problems</span>
          <ArrowRight size={16} />
        </Link>
      </div>

      {/* Stats Cards Grid */}
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {/* Total Solved */}
        <GlassCard className="flex items-center space-x-4 border-l-4 border-l-emeraldCustom">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emeraldCustom/10 text-emeraldCustom">
            <CheckCircle size={22} />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Total Solved</p>
            <p className="text-2xl font-extrabold text-white mt-0.5">{totalSolved}</p>
            <p className="text-xs text-slate-500 font-medium">Across all Sheets</p>
          </div>
        </GlassCard>

        {/* Current Streak */}
        <GlassCard className="flex items-center space-x-4 border-l-4 border-l-orange-500">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-orange-500/10 text-orange-500">
            <Flame size={22} className="fill-orange-500/20" />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Active Streak</p>
            <p className="text-2xl font-extrabold text-white mt-0.5">{user?.streak || 0} Days</p>
            <p className="text-xs text-slate-500 font-medium">Record: {user?.longestStreak || 0} days</p>
          </div>
        </GlassCard>

        {/* Weekly Solves */}
        <GlassCard className="flex items-center space-x-4 border-l-4 border-l-brand-500">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-500/10 text-brand-400">
            <TrendingUp size={22} />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Solved Weekly</p>
            <p className="text-2xl font-extrabold text-white mt-0.5">{solvedThisWeekCount}</p>
            <p className="text-xs text-slate-500 font-medium">Last 7 days solves</p>
          </div>
        </GlassCard>

        {/* Monthly Solves */}
        <GlassCard className="flex items-center space-x-4 border-l-4 border-l-cyanCustom">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-cyanCustom/10 text-cyanCustom">
            <Award size={22} />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Solved Monthly</p>
            <p className="text-2xl font-extrabold text-white mt-0.5">{solvedThisMonthCount}</p>
            <p className="text-xs text-slate-500 font-medium">Last 30 days solves</p>
          </div>
        </GlassCard>
      </div>

      {/* Main Charts & Goals */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Daily Goal Tracking Ring */}
        <GlassCard className="flex flex-col items-center justify-between text-center min-h-[350px]">
          <div className="w-full flex items-center justify-between border-b border-slate-800/60 pb-3">
            <h3 className="text-sm font-bold text-white flex items-center space-x-2">
              <Sparkles size={16} className="text-brand-400" />
              <span>Daily Goal Track</span>
            </h3>
            <span className="text-xs text-brand-400 font-semibold">{solvedTodayCount} of {user?.dailyGoal || 3} solved</span>
          </div>

          <div className="relative my-6 flex h-40 w-40 items-center justify-center">
            {/* SVG Progress Circle */}
            <svg className="h-full w-full -rotate-90">
              <circle
                cx="80"
                cy="80"
                r="64"
                className="stroke-slate-800 fill-none"
                strokeWidth="12"
              />
              <circle
                cx="80"
                cy="80"
                r="64"
                className="stroke-brand-500 fill-none transition-all duration-1000"
                strokeWidth="12"
                strokeDasharray={402}
                strokeDashoffset={402 - (402 * dailyGoalPercent) / 100}
                strokeLinecap="round"
              />
            </svg>
            <div className="absolute flex flex-col items-center">
              <span className="text-3xl font-extrabold text-white">{dailyGoalPercent}%</span>
              <span className="text-xxs font-semibold uppercase tracking-widest text-slate-500 mt-1">Goal Status</span>
            </div>
          </div>

          <div className="text-slate-400 text-xs leading-relaxed max-w-[220px]">
            {solvedTodayCount >= (user?.dailyGoal || 3) ? (
              <span className="text-emeraldCustom font-semibold">🎉 Congratulations! Daily target achieved. Save a note or test contests to stay fresh.</span>
            ) : (
              <span>Solve <strong className="text-brand-400">{Math.max(0, (user?.dailyGoal || 3) - solvedTodayCount)}</strong> more problem(s) today to keep your streak burning.</span>
            )}
          </div>
        </GlassCard>

        {/* Weekly Solves Trend AreaChart */}
        <GlassCard className="lg:col-span-2 min-h-[350px] flex flex-col">
          <div className="flex items-center justify-between border-b border-slate-800/60 pb-3 mb-4">
            <h3 className="text-sm font-bold text-white flex items-center space-x-2">
              <TrendingUp size={16} className="text-indigo-400" />
              <span>Weekly Solves Curve</span>
            </h3>
            <span className="text-xs text-slate-500 font-medium">Daily solves activity log</span>
          </div>

          <div className="flex-1 w-full min-h-[250px]">
            {totalSolved === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-slate-500 text-sm">
                <BookOpen className="mb-2" size={32} />
                <span>No problem solved logs this week.</span>
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={weeklyTrendData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorSolved" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="name" stroke="#64748b" fontSize={11} tickLine={false} />
                  <YAxis stroke="#64748b" fontSize={11} tickLine={false} allowDecimals={false} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#1e293b', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '8px' }}
                    labelStyle={{ color: '#94a3b8', fontWeight: 600 }}
                  />
                  <Area type="monotone" dataKey="Solved" stroke="#8b5cf6" strokeWidth={2.5} fillOpacity={1} fill="url(#colorSolved)" />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>
        </GlassCard>
      </div>

      {/* Dynamic Breakdown Charts */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Topic performance Radar */}
        <GlassCard className="min-h-[320px] flex flex-col">
          <div className="border-b border-slate-800/60 pb-3 mb-4">
            <h3 className="text-sm font-bold text-white flex items-center space-x-2">
              <Code2 className="text-yellow-400" size={16} />
              <span>Topic-wise Masteries</span>
            </h3>
          </div>
          <div className="flex-1 flex items-center justify-center min-h-[220px]">
            {totalSolved === 0 ? (
              <span className="text-slate-500 text-xs">Complete problems to populate radar distribution.</span>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart cx="50%" cy="50%" r="80%" data={topicData}>
                  <PolarGrid stroke="rgba(255,255,255,0.05)" />
                  <PolarAngleAxis dataKey="subject" stroke="#64748b" fontSize={10} />
                  <PolarRadiusAxis angle={30} domain={[0, 10]} stroke="#64748b" fontSize={9} />
                  <Radar name="Solved" dataKey="Count" stroke="#8b5cf6" fill="#8b5cf6" fillOpacity={0.25} />
                </RadarChart>
              </ResponsiveContainer>
            )}
          </div>
        </GlassCard>

        {/* Difficulty Breakdown Pie */}
        <GlassCard className="min-h-[320px] flex flex-col">
          <div className="border-b border-slate-800/60 pb-3 mb-4">
            <h3 className="text-sm font-bold text-white flex items-center space-x-2">
              <Award className="text-roseCustom" size={16} />
              <span>Difficulty Spread</span>
            </h3>
          </div>
          <div className="flex-grow flex flex-col sm:flex-row items-center justify-around">
            <div className="relative h-[160px] w-[160px]">
              {totalSolved === 0 ? (
                <div className="h-full w-full rounded-full border border-dashed border-slate-800 flex items-center justify-center text-slate-600 text-xs">Empty</div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={difficultyChartData}
                      cx="50%"
                      cy="50%"
                      innerRadius={50}
                      outerRadius={70}
                      paddingAngle={4}
                      dataKey="value"
                    >
                      {difficultyChartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
              )}
              {totalSolved > 0 && (
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-lg font-bold text-white">{totalSolved}</span>
                  <span className="text-xxs text-slate-500 uppercase tracking-widest">Total</span>
                </div>
              )}
            </div>

            {/* Labels */}
            <div className="flex flex-col space-y-2 mt-4 sm:mt-0">
              <div className="flex items-center space-x-2.5">
                <span className="h-3 w-3 rounded-full bg-emeraldCustom"></span>
                <span className="text-xs text-slate-400 font-medium">Easy: {difficultyStats.easy}</span>
              </div>
              <div className="flex items-center space-x-2.5">
                <span className="h-3 w-3 rounded-full bg-yellow-500"></span>
                <span className="text-xs text-slate-400 font-medium">Medium: {difficultyStats.medium}</span>
              </div>
              <div className="flex items-center space-x-2.5">
                <span className="h-3 w-3 rounded-full bg-roseCustom"></span>
                <span className="text-xs text-slate-400 font-medium">Hard: {difficultyStats.hard}</span>
              </div>
            </div>
          </div>
        </GlassCard>

        {/* Mini Upcoming Contests */}
        <GlassCard className="min-h-[320px] flex flex-col">
          <div className="flex items-center justify-between border-b border-slate-800/60 pb-3 mb-4">
            <h3 className="text-sm font-bold text-white flex items-center space-x-2">
              <Calendar className="text-cyanCustom" size={16} />
              <span>Upcoming Contests</span>
            </h3>
            <Link to="/contests" className="text-xs font-semibold text-brand-400 hover:text-brand-300 flex items-center space-x-1">
              <span>View Calendar</span>
              <ArrowRight size={12} />
            </Link>
          </div>

          <div className="flex-1 overflow-y-auto space-y-3 pr-1">
            {contests.length === 0 ? (
              <div className="h-full flex items-center justify-center text-slate-500 text-xs">
                <span>No contests scheduled.</span>
              </div>
            ) : (
              contests.slice(0, 3).map((contest, idx) => {
                const colors = {
                  LeetCode: 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20',
                  Codeforces: 'bg-brand-500/10 text-brand-400 border-brand-500/20',
                  CodeChef: 'bg-emeraldCustom/10 text-emeraldCustom border-emeraldCustom/20',
                  AtCoder: 'bg-roseCustom/10 text-roseCustom border-roseCustom/20'
                };
                const formattedDate = new Date(contest.date).toLocaleString([], {
                  month: 'short',
                  day: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit'
                });
                return (
                  <div
                    key={contest._id || idx}
                    className="flex flex-col p-3 rounded-xl border border-slate-800/50 bg-slate-950/20 hover:border-slate-800 transition-all justify-between"
                  >
                    <div className="flex items-start justify-between space-x-2">
                      <span className="text-xs font-bold text-slate-200 line-clamp-1">{contest.title}</span>
                      <span className={`text-xxs font-bold px-2 py-0.5 border rounded-full ${colors[contest.platform] || colors.LeetCode}`}>
                        {contest.platform}
                      </span>
                    </div>
                    <span className="text-xxs text-slate-500 font-semibold mt-2">{formattedDate}</span>
                  </div>
                );
              })
            )}
          </div>
        </GlassCard>
      </div>
    </div>
  );
};

export default Dashboard;
