import React, { useEffect, useState } from 'react';
import { Trophy, Medal, Star, Github, Linkedin, ArrowRight, RefreshCw } from 'lucide-react';
import { api } from '../services/api';
import GlassCard from '../components/GlassCard';
import { TableSkeleton } from '../components/SkeletonLoader';

export const Leaderboard = () => {
  const [loading, setLoading] = useState(true);
  const [leaderboard, setLeaderboard] = useState([]);

  const loadLeaderboard = async () => {
    try {
      setLoading(true);
      const res = await api.getLeaderboard();
      if (res.success) {
        setLeaderboard(res.leaderboard);
      }
    } catch (err) {
      console.error('Failed to load leaderboard:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadLeaderboard();
  }, []);

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col justify-between space-y-4 sm:flex-row sm:items-center sm:space-y-0">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-white md:text-3xl">
            Leaderboard
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Keep pushing! See where you stand against fellow coders on Code2Hire.
          </p>
        </div>

        <button
          onClick={loadLeaderboard}
          className="glass-btn-secondary flex items-center space-x-2 py-2.5 text-xs self-start sm:self-auto"
        >
          <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
          <span>Refresh Leaderboard</span>
        </button>
      </div>

      {/* Top 3 Ranks Hero Cards */}
      {!loading && leaderboard.length > 0 && (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
          {/* 2nd place */}
          {leaderboard[1] && (
            <GlassCard className="flex flex-col items-center justify-between text-center border-t-4 border-t-slate-400 py-6 order-2 sm:order-1">
              <div className="relative">
                <div className="flex h-14 w-14 items-center justify-center rounded-full bg-slate-400/10 text-slate-300 font-extrabold text-lg border border-slate-400/30">
                  {leaderboard[1].name ? leaderboard[1].name[0] : '2'}
                </div>
                <span className="absolute -top-2.5 -right-2.5 flex h-7 w-7 items-center justify-center rounded-full bg-slate-400 text-slate-950 font-bold text-xs">
                  2
                </span>
              </div>
              <div className="mt-3 space-y-1">
                <h3 className="text-sm font-bold text-white leading-none">{leaderboard[1].name}</h3>
                <p className="text-3xs text-slate-500 font-medium">{leaderboard[1].college}</p>
              </div>
              <div className="mt-4 flex items-center justify-center space-x-4 text-xxs font-bold text-slate-400">
                <span>Solved: {leaderboard[1].solvedCount}</span>
                <span>•</span>
                <span>Streak: {leaderboard[1].streak}d</span>
              </div>
            </GlassCard>
          )}

          {/* 1st place */}
          {leaderboard[0] && (
            <GlassCard className="flex flex-col items-center justify-between text-center border-t-4 border-t-yellow-500 py-8 order-1 sm:order-2 scale-105 shadow-neonViolet/5">
              <div className="relative">
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-yellow-500/10 text-yellow-400 font-extrabold text-xl border border-yellow-500/30">
                  {leaderboard[0].name ? leaderboard[0].name[0] : '1'}
                </div>
                <span className="absolute -top-3 -right-3 flex h-8 w-8 items-center justify-center rounded-full bg-yellow-500 text-slate-950 font-extrabold text-sm shadow-neonCyan/20">
                  <Trophy size={16} />
                </span>
              </div>
              <div className="mt-3 space-y-1">
                <h3 className="text-base font-extrabold text-white leading-none">{leaderboard[0].name}</h3>
                <p className="text-xxs text-slate-400 font-bold flex items-center justify-center space-x-1">
                  <Star size={10} className="fill-yellow-500 text-yellow-500" />
                  <span>{leaderboard[0].college}</span>
                </p>
              </div>
              <div className="mt-5 flex items-center justify-center space-x-4 text-xs font-bold text-brand-400">
                <span>Solved: {leaderboard[0].solvedCount}</span>
                <span>•</span>
                <span>Streak: {leaderboard[0].streak}d</span>
              </div>
            </GlassCard>
          )}

          {/* 3rd place */}
          {leaderboard[2] && (
            <GlassCard className="flex flex-col items-center justify-between text-center border-t-4 border-t-amber-700 py-6 order-3 sm:order-3">
              <div className="relative">
                <div className="flex h-14 w-14 items-center justify-center rounded-full bg-amber-700/10 text-amber-500 font-extrabold text-lg border border-amber-700/30">
                  {leaderboard[2].name ? leaderboard[2].name[0] : '3'}
                </div>
                <span className="absolute -top-2.5 -right-2.5 flex h-7 w-7 items-center justify-center rounded-full bg-amber-700 text-white font-bold text-xs">
                  3
                </span>
              </div>
              <div className="mt-3 space-y-1">
                <h3 className="text-sm font-bold text-white leading-none">{leaderboard[2].name}</h3>
                <p className="text-3xs text-slate-500 font-medium">{leaderboard[2].college}</p>
              </div>
              <div className="mt-4 flex items-center justify-center space-x-4 text-xxs font-bold text-slate-400">
                <span>Solved: {leaderboard[2].solvedCount}</span>
                <span>•</span>
                <span>Streak: {leaderboard[2].streak}d</span>
              </div>
            </GlassCard>
          )}
        </div>
      )}

      {/* Leaderboard Table List */}
      {loading ? (
        <TableSkeleton rows={8} />
      ) : leaderboard.length === 0 ? (
        <div className="glass-panel rounded-2xl p-12 text-center text-slate-500">
          <Medal className="mx-auto text-slate-700 mb-2" size={32} />
          <h3 className="text-sm font-bold text-slate-400">Leaderboard is empty</h3>
          <p className="text-xs text-slate-600 mt-1">Be the first to register and solve a problem!</p>
        </div>
      ) : (
        <div className="glass-panel rounded-2xl overflow-hidden border border-slate-800/40">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-800/80 bg-slate-950/20 text-slate-400 text-xs uppercase tracking-wider font-semibold">
                  <th className="py-4 px-6 text-center w-20">Rank</th>
                  <th className="py-4 px-6">Name</th>
                  <th className="py-4 px-6">College</th>
                  <th className="py-4 px-6 w-36 text-center">Problems Solved</th>
                  <th className="py-4 px-6 w-32 text-center">Current Streak</th>
                  <th className="py-4 px-6 w-28 text-center">Links</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/40 text-slate-300">
                {leaderboard.map((user, idx) => {
                  const rank = idx + 1;
                  let rankBadge = '';
                  if (rank === 1) rankBadge = 'text-yellow-400 font-extrabold';
                  if (rank === 2) rankBadge = 'text-slate-300 font-bold';
                  if (rank === 3) rankBadge = 'text-amber-500 font-bold';

                  return (
                    <tr key={user._id} className="hover:bg-slate-800/10 transition-colors">
                      {/* Rank */}
                      <td className={`py-4 px-6 text-center font-bold ${rankBadge}`}>
                        {rank}
                      </td>

                      {/* Name */}
                      <td className="py-4 px-6 font-semibold text-slate-200">
                        {user.name}
                      </td>

                      {/* College */}
                      <td className="py-4 px-6 text-slate-400 text-xs">
                        {user.college || 'Not Specified'}
                      </td>

                      {/* Problems Solved */}
                      <td className="py-4 px-6 text-center font-extrabold text-white text-sm">
                        {user.solvedCount}
                      </td>

                      {/* Current Streak */}
                      <td className="py-4 px-6 text-center font-extrabold text-orange-400">
                        {user.streak} days
                      </td>

                      {/* Links */}
                      <td className="py-4 px-6">
                        <div className="flex items-center justify-center space-x-3 text-slate-500">
                          {user.githubUsername && (
                            <a
                              href={`https://github.com/${user.githubUsername}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="hover:text-white transition-all"
                            >
                              <Github size={14} />
                            </a>
                          )}
                          {user.linkedin && (
                            <a
                              href={user.linkedin}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="hover:text-brand-400 transition-all"
                            >
                              <Linkedin size={14} />
                            </a>
                          )}
                          {!user.githubUsername && !user.linkedin && (
                            <span className="text-xxs font-medium text-slate-700">-</span>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default Leaderboard;
