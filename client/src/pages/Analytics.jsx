import React, { useEffect, useState } from 'react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, BarChart, Bar, Cell } from 'recharts';
import { Calendar, BarChart2, Award, Zap, HelpCircle, Activity } from 'lucide-react';
import { api } from '../services/api';
import GlassCard from '../components/GlassCard';
import { ChartSkeleton, TableSkeleton } from '../components/SkeletonLoader';

export const Analytics = () => {
  const [loading, setLoading] = useState(true);
  const [progressData, setProgressData] = useState([]);

  useEffect(() => {
    const loadProgress = async () => {
      try {
        setLoading(true);
        const res = await api.getProgress();
        if (res.success) {
          setProgressData(res.progress);
        }
      } catch (err) {
        console.error('Failed to load progress analytics:', err);
      } finally {
        setLoading(false);
      }
    };
    loadProgress();
  }, []);

  // Compute metrics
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

  // Group by topic to find most and least practiced topics
  const getTopicMetrics = () => {
    const topics = {};
    progressData.forEach((p) => {
      const t = p.problemId?.topic || 'General';
      topics[t] = (topics[t] || 0) + 1;
    });

    const sortedTopics = Object.entries(topics).sort((a, b) => b[1] - a[1]);

    return {
      mostSolved: sortedTopics.length > 0 ? sortedTopics[0][0] : 'None yet',
      mostSolvedCount: sortedTopics.length > 0 ? sortedTopics[0][1] : 0,
      leastSolved: sortedTopics.length > 1 ? sortedTopics[sortedTopics.length - 1][0] : 'None yet',
      leastSolvedCount: sortedTopics.length > 1 ? sortedTopics[sortedTopics.length - 1][1] : 0,
      allTopics: sortedTopics.map(([name, count]) => ({ name, count })),
    };
  };

  const topicMetrics = getTopicMetrics();

  // Progression over the last 30 days
  const getProgressionData = () => {
    const data = [];
    let cumulative = 0;
    
    // Reverse count solves before 30 days to start cumulative correctly
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    thirtyDaysAgo.setHours(0,0,0,0);

    const historicalSolved = progressData.filter(p => new Date(p.completedAt) < thirtyDaysAgo).length;
    cumulative = historicalSolved;

    for (let i = 29; i >= 0; i--) {
      const targetDate = new Date();
      targetDate.setDate(targetDate.getDate() - i);
      targetDate.setHours(0,0,0,0);

      const dayEnd = new Date(targetDate);
      dayEnd.setHours(23,59,59,999);

      const countToday = progressData.filter((p) => {
        const d = new Date(p.completedAt);
        return d >= targetDate && d <= dayEnd;
      }).length;

      cumulative += countToday;

      data.push({
        date: targetDate.toLocaleDateString([], { month: 'short', day: 'numeric' }),
        'Problems Solved': cumulative,
        DailySolves: countToday
      });
    }
    return data;
  };
  
  const progressionData = getProgressionData();

  // Create GitHub-like activity grid for the last 30 days
  const getActivityGrid = () => {
    const grid = [];
    for (let i = 29; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      d.setHours(0,0,0,0);

      const dayEnd = new Date(d);
      dayEnd.setHours(23, 59, 59, 999);

      const count = progressData.filter((p) => {
        const cDate = new Date(p.completedAt);
        return cDate >= d && cDate <= dayEnd;
      }).length;

      grid.push({ date: d, count });
    }
    return grid;
  };

  const activityGrid = getActivityGrid();

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          <TableSkeleton rows={3} />
          <TableSkeleton rows={3} />
        </div>
        <ChartSkeleton />
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-white md:text-3xl">
          Preparation Analytics
        </h1>
        <p className="text-sm text-slate-400 mt-1">
          Detailed metrics tracking your progression speed, difficulty ratios, and topic diagnostics.
        </p>
      </div>

      {/* Analytics widgets */}
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {/* Easy Solved */}
        <GlassCard className="p-5 flex items-center space-x-4 border-l-4 border-l-emeraldCustom">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emeraldCustom/10 text-emeraldCustom">
            <Award size={20} />
          </div>
          <div>
            <p className="text-xxs font-bold text-slate-400 uppercase tracking-wider">Easy Solves</p>
            <p className="text-xl font-extrabold text-white mt-0.5">{difficultyStats.easy}</p>
            <p className="text-xxs text-slate-500 font-semibold">Mastered basics</p>
          </div>
        </GlassCard>

        {/* Medium Solved */}
        <GlassCard className="p-5 flex items-center space-x-4 border-l-4 border-l-yellow-500">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-yellow-500/10 text-yellow-400">
            <Award size={20} />
          </div>
          <div>
            <p className="text-xxs font-bold text-slate-400 uppercase tracking-wider">Medium Solves</p>
            <p className="text-xl font-extrabold text-white mt-0.5">{difficultyStats.medium}</p>
            <p className="text-xxs text-slate-500 font-semibold">Interview sweet spot</p>
          </div>
        </GlassCard>

        {/* Hard Solved */}
        <GlassCard className="p-5 flex items-center space-x-4 border-l-4 border-l-roseCustom">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-roseCustom/10 text-roseCustom">
            <Award size={20} />
          </div>
          <div>
            <p className="text-xxs font-bold text-slate-400 uppercase tracking-wider">Hard Solves</p>
            <p className="text-xl font-extrabold text-white mt-0.5">{difficultyStats.hard}</p>
            <p className="text-xxs text-slate-500 font-semibold">Advanced masteries</p>
          </div>
        </GlassCard>

        {/* Top Topic */}
        <GlassCard className="p-5 flex items-center space-x-4 border-l-4 border-l-brand-500">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-500/10 text-brand-400">
            <Zap size={20} />
          </div>
          <div>
            <p className="text-xxs font-bold text-slate-400 uppercase tracking-wider">Strongest Topic</p>
            <p className="text-sm font-extrabold text-white mt-0.5 truncate max-w-[150px]">{topicMetrics.mostSolved}</p>
            <p className="text-xxs text-slate-500 font-semibold">Count: {topicMetrics.mostSolvedCount} solved</p>
          </div>
        </GlassCard>
      </div>

      {/* Progression Area Chart */}
      <GlassCard className="min-h-[380px] flex flex-col">
        <div className="flex items-center justify-between border-b border-slate-800/60 pb-3 mb-5">
          <h3 className="text-sm font-bold text-white flex items-center space-x-2">
            <Activity size={16} className="text-brand-400" />
            <span>30-Day Growth Cumulative</span>
          </h3>
          <span className="text-xs text-slate-500 font-medium">Solving velocity tracking</span>
        </div>

        <div className="flex-grow w-full min-h-[250px]">
          {totalSolved === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-slate-500 text-sm">
              <HelpCircle className="mb-2" size={32} />
              <span>Solve problems to display progression analytics.</span>
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={progressionData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorGrowth" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.25} />
                    <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="date" stroke="#64748b" fontSize={10} tickLine={false} />
                <YAxis stroke="#64748b" fontSize={10} tickLine={false} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#1e293b', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '8px' }}
                  labelStyle={{ color: '#94a3b8', fontWeight: 600 }}
                />
                <Area type="monotone" dataKey="Problems Solved" stroke="#8b5cf6" strokeWidth={2.5} fillOpacity={1} fill="url(#colorGrowth)" />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </div>
      </GlassCard>

      {/* Grid activities & diagnostics */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* GitHub like Heatmap grid (Last 30 days) */}
        <GlassCard className="lg:col-span-2 flex flex-col justify-between p-6">
          <div className="border-b border-slate-800/60 pb-3 mb-4">
            <h3 className="text-sm font-bold text-white flex items-center space-x-2">
              <Calendar size={16} className="text-cyanCustom" />
              <span>30-Day Activity Heatmap</span>
            </h3>
          </div>

          {/* Shaded blocks grid */}
          <div className="grid grid-cols-6 sm:grid-cols-10 gap-3 py-4">
            {activityGrid.map((item, idx) => {
              const solvedCount = item.count;
              let bg = 'bg-slate-800/35 border-slate-800/20'; // 0 solved
              if (solvedCount === 1) bg = 'bg-brand-500/25 border-brand-500/20 shadow-brand-500/5';
              if (solvedCount === 2) bg = 'bg-brand-500/60 border-brand-500/40';
              if (solvedCount >= 3) bg = 'bg-brand-500 border-brand-400 shadow-neonViolet/10';

              const formattedDate = new Date(item.date).toLocaleDateString([], {
                month: 'short',
                day: 'numeric'
              });

              return (
                <div
                  key={idx}
                  className={`aspect-square flex flex-col items-center justify-center rounded-xl border text-center p-1.5 transition-all hover:scale-105 ${bg}`}
                  title={`${formattedDate}: ${solvedCount} problems solved`}
                >
                  <span className="text-xxs font-bold text-slate-400">{new Date(item.date).getDate()}</span>
                  <span className="text-3xs font-extrabold text-white mt-0.5">
                    {solvedCount > 0 ? `${solvedCount}s` : ''}
                  </span>
                </div>
              );
            })}
          </div>

          <div className="flex items-center space-x-4 text-xxs font-semibold text-slate-500 self-end mt-4">
            <span>Less</span>
            <div className="flex space-x-1.5">
              <span className="h-3.5 w-3.5 rounded-md border border-slate-800/20 bg-slate-800/35"></span>
              <span className="h-3.5 w-3.5 rounded-md bg-brand-500/25"></span>
              <span className="h-3.5 w-3.5 rounded-md bg-brand-500/60"></span>
              <span className="h-3.5 w-3.5 rounded-md bg-brand-500"></span>
            </div>
            <span>More Solves</span>
          </div>
        </GlassCard>

        {/* Topic Breakdown BarChart */}
        <GlassCard className="flex flex-col">
          <div className="border-b border-slate-800/60 pb-3 mb-4">
            <h3 className="text-sm font-bold text-white flex items-center space-x-2">
              <BarChart2 size={16} className="text-yellow-400" />
              <span>Topic Diagnostics</span>
            </h3>
          </div>

          <div className="flex-1 w-full min-h-[220px]">
            {totalSolved === 0 ? (
              <span className="text-slate-600 text-xs">No topics mastered.</span>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={topicMetrics.allTopics.slice(0, 5)} layout="vertical" margin={{ top: 0, right: 10, left: -25, bottom: 0 }}>
                  <XAxis type="number" stroke="#64748b" fontSize={9} tickLine={false} />
                  <YAxis dataKey="name" type="category" stroke="#64748b" fontSize={9} tickLine={false} />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#1e293b', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '8px' }}
                    labelStyle={{ color: '#94a3b8', fontWeight: 600 }}
                  />
                  <Bar dataKey="count" fill="#8b5cf6" radius={[0, 4, 4, 0]}>
                    {topicMetrics.allTopics.slice(0, 5).map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={index === 0 ? '#8b5cf6' : '#6366f1'} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </GlassCard>
      </div>
    </div>
  );
};

export default Analytics;
