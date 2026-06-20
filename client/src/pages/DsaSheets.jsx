import React, { useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';
import { 
  CheckCircle2, Circle, Search, Filter, ExternalLink, 
  HelpCircle, RefreshCw, Sparkles 
} from 'lucide-react';
import { api } from '../services/api';
import { updateUser } from '../redux/authSlice';
import GlassCard from '../components/GlassCard';
import { TableSkeleton } from '../components/SkeletonLoader';
import AiAssistant from '../components/AiAssistant';

export const DsaSheets = () => {
  const dispatch = useDispatch();
  const [loading, setLoading] = useState(true);
  const [problems, setProblems] = useState([]);
  const [solvedIds, setSolvedIds] = useState(new Set());
  const [activeSheet, setActiveSheet] = useState('striver_a2z'); // Default sheet
  
  // AI assistant drawer triggers
  const [activeProblemForAi, setActiveProblemForAi] = useState(null);
  const [isAiOpen, setIsAiOpen] = useState(false);

  // Filters
  const [search, setSearch] = useState('');
  const [difficulty, setDifficulty] = useState('');
  const [topic, setTopic] = useState('');
  const [company, setCompany] = useState('');
  const [platform, setPlatform] = useState('');
  const [statusFilter, setStatusFilter] = useState('all'); // 'all', 'completed', 'incomplete'

  const companiesList = [
    'Google', 'Microsoft', 'Amazon', 'Adobe', 'Atlassian', 'Uber', 
    'Goldman Sachs', 'JP Morgan', 'Walmart', 'Oracle', 'PayPal', 
    'Flipkart', 'Zomato', 'Swiggy', 'TCS', 'Infosys', 'Wipro', 
    'Accenture', 'Cognizant'
  ];

  const loadData = async () => {
    try {
      setLoading(true);
      const [problemsRes, progressRes] = await Promise.all([
        api.getProblems({ sheet: activeSheet }),
        api.getProgress()
      ]);

      if (problemsRes.success) {
        setProblems(problemsRes.problems);
      }
      if (progressRes.success) {
        const solved = new Set(progressRes.progress.map((p) => {
          return p.problemId?._id || p.problemId;
        }));
        setSolvedIds(solved);
      }
    } catch (err) {
      console.error('Failed to load DSA problems:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [activeSheet]);

  const handleToggleSolve = async (problemId, isCurrentlySolved) => {
    try {
      if (isCurrentlySolved) {
        const res = await api.undoProblem(problemId);
        if (res.success) {
          const updated = new Set(solvedIds);
          updated.delete(problemId);
          setSolvedIds(updated);
        }
      } else {
        const res = await api.completeProblem(problemId);
        if (res.success) {
          const updated = new Set(solvedIds);
          updated.add(problemId);
          setSolvedIds(updated);
          if (res.user) {
            dispatch(updateUser(res.user));
          }
        }
      }
    } catch (err) {
      console.error('Failed to toggle solve state:', err.message);
    }
  };

  const uniqueTopics = Array.from(new Set(problems.map((p) => p.topic))).sort();

  // Filter logic
  const filteredProblems = problems.filter((p) => {
    const matchesSearch = p.title.toLowerCase().includes(search.toLowerCase());
    const matchesDiff = difficulty ? p.difficulty === difficulty : true;
    const matchesTopic = topic ? p.topic === topic : true;
    const matchesCompany = company ? (p.companies && p.companies.includes(company)) : true;
    const matchesPlatform = platform ? p.platform === platform : true;
    
    const isSolved = solvedIds.has(p._id);
    const matchesStatus = 
      statusFilter === 'all' ? true :
      statusFilter === 'completed' ? isSolved : !isSolved;

    return matchesSearch && matchesDiff && matchesTopic && matchesCompany && matchesPlatform && matchesStatus;
  });

  const sheetTotalCount = problems.length;
  const sheetSolvedCount = problems.filter((p) => solvedIds.has(p._id)).length;
  const progressPercent = sheetTotalCount > 0 ? Math.round((sheetSolvedCount / sheetTotalCount) * 100) : 0;

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col justify-between space-y-4 sm:flex-row sm:items-center sm:space-y-0">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-white md:text-3xl">
            DSA Sheet Tracker
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Build muscle memory by resolving standard placement interview problem sets.
          </p>
        </div>
        
        <button
          onClick={loadData}
          className="glass-btn-secondary flex items-center space-x-2 py-2 text-xs self-start sm:self-auto"
        >
          <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
          <span>Refresh Sheet</span>
        </button>
      </div>

      {/* 6 Sheets Tabs */}
      <div className="flex flex-wrap gap-1 border-b border-slate-800/80 pb-px">
        {[
          { id: 'striver_a2z', label: 'Striver A2Z DSA' },
          { id: 'striver_sde', label: 'Striver SDE' },
          { id: 'blind75', label: 'Blind 75' },
          { id: 'neetcode150', label: 'NeetCode 150' },
          { id: 'leetcode_top100', label: 'LeetCode 100' },
          { id: 'gfg_top100', label: 'GFG Top 100' },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => {
              setActiveSheet(tab.id);
              setSearch('');
              setDifficulty('');
              setTopic('');
              setCompany('');
              setPlatform('');
              setStatusFilter('all');
            }}
            className={`pb-3 text-xs sm:text-sm font-bold border-b-2 transition-all px-3 sm:px-4 ${
              activeSheet === tab.id
                ? 'border-brand-500 text-brand-400 font-extrabold'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Completion ratios */}
      <GlassCard className="flex flex-col md:flex-row items-center justify-between py-5 px-8 border-l-4 border-l-brand-500 gap-4">
        <div className="flex flex-col space-y-0.5 text-center md:text-left">
          <span className="text-3xs font-bold uppercase tracking-widest text-slate-500">Sheet Completion Ratio</span>
          <span className="text-lg font-extrabold text-white">
            {sheetSolvedCount} of {sheetTotalCount} Problems Mastered
          </span>
        </div>

        <div className="flex-grow w-full max-w-md flex items-center space-x-4">
          <div className="flex-grow h-2.5 bg-slate-850 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-brand-600 to-indigo-500 rounded-full transition-all duration-1000"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
          <span className="text-base font-extrabold text-brand-400">{progressPercent}%</span>
        </div>
      </GlassCard>

      {/* Filters box */}
      <GlassCard className="p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
        {/* Search */}
        <div className="relative">
          <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-500">
            <Search size={14} />
          </span>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search problems..."
            className="glass-input pl-8.5 text-xs py-2 w-full"
          />
        </div>

        {/* Company filter */}
        <div className="relative">
          <select
            value={company}
            onChange={(e) => setCompany(e.target.value)}
            className="glass-input text-xs py-2 w-full bg-slate-900 cursor-pointer appearance-none"
          >
            <option value="">All Companies</option>
            {companiesList.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>

        {/* Platform filter */}
        <div className="relative">
          <select
            value={platform}
            onChange={(e) => setPlatform(e.target.value)}
            className="glass-input text-xs py-2 w-full bg-slate-900 cursor-pointer appearance-none"
          >
            <option value="">All Platforms</option>
            <option value="LeetCode">LeetCode</option>
            <option value="GeeksforGeeks">GeeksforGeeks</option>
          </select>
        </div>

        {/* Status filter */}
        <div className="relative">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="glass-input text-xs py-2 w-full bg-slate-900 cursor-pointer appearance-none"
          >
            <option value="all">All Statuses</option>
            <option value="completed">Solved</option>
            <option value="incomplete">Unsolved</option>
          </select>
        </div>

        {/* Difficulty filter */}
        <div className="relative">
          <select
            value={difficulty}
            onChange={(e) => setDifficulty(e.target.value)}
            className="glass-input text-xs py-2 w-full bg-slate-900 cursor-pointer appearance-none"
          >
            <option value="">All Difficulties</option>
            <option value="Easy">Easy</option>
            <option value="Medium">Medium</option>
            <option value="Hard">Hard</option>
          </select>
        </div>

        {/* Topic filter */}
        <div className="relative">
          <select
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            className="glass-input text-xs py-2 w-full bg-slate-900 cursor-pointer appearance-none"
          >
            <option value="">All Topics</option>
            {uniqueTopics.map((t) => (
              <option key={t} value={t}>{t}</option>
            ))}
          </select>
        </div>
      </GlassCard>

      {/* Problem list */}
      {loading ? (
        <TableSkeleton rows={8} />
      ) : filteredProblems.length === 0 ? (
        <div className="glass-panel rounded-2xl p-12 text-center text-slate-500 space-y-3">
          <HelpCircle className="mx-auto text-slate-700 animate-pulse" size={40} />
          <h3 className="text-sm font-bold text-slate-400">No problems found</h3>
          <p className="text-xs text-slate-650">Try adjusting your filters or search keywords.</p>
        </div>
      ) : (
        <div className="glass-panel rounded-2xl overflow-hidden border border-slate-800/40 bg-slate-950/5">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-800/80 bg-slate-950/20 text-slate-400 text-xs uppercase tracking-wider font-semibold">
                  <th className="py-4 px-6 text-center w-16">Status</th>
                  <th className="py-4 px-6">Problem Name</th>
                  <th className="py-4 px-6 w-32">Platform</th>
                  <th className="py-4 px-6 w-32">Difficulty</th>
                  <th className="py-4 px-6 w-36">Topic</th>
                  <th className="py-4 px-6 w-24 text-center">AI Mentor</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/40 text-xs text-slate-300">
                {filteredProblems.map((problem) => {
                  const isSolved = solvedIds.has(problem._id);
                  const diffColor = 
                    problem.difficulty === 'Easy' ? 'bg-emeraldCustom/10 text-emeraldCustom border-emeraldCustom/20 shadow-emeraldCustom/5' :
                    problem.difficulty === 'Medium' ? 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20' :
                    'bg-roseCustom/10 text-roseCustom border-roseCustom/20';

                  return (
                    <tr
                      key={problem._id}
                      className={`hover:bg-slate-805 transition-colors ${
                        isSolved ? 'bg-emeraldCustom/[0.01]' : ''
                      }`}
                    >
                      {/* Status */}
                      <td className="py-3 px-6 text-center">
                        <button
                          onClick={() => handleToggleSolve(problem._id, isSolved)}
                          className={`focus:outline-none transition-all ${
                            isSolved ? 'text-emeraldCustom' : 'text-slate-600 hover:text-brand-400'
                          }`}
                        >
                          {isSolved ? <CheckCircle2 size={18} /> : <Circle size={18} />}
                        </button>
                      </td>

                      {/* Title & Companies */}
                      <td className="py-3 px-6">
                        <div className="flex flex-col">
                          <div className="flex items-center space-x-2">
                            <a
                              href={problem.link}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="font-bold text-slate-200 hover:text-brand-400 flex items-center space-x-1.5 transition-all"
                            >
                              <span className={isSolved ? 'line-through text-slate-500' : ''}>
                                {problem.title}
                              </span>
                              <ExternalLink size={11} className="text-slate-600 flex-shrink-0" />
                            </a>
                          </div>

                          {/* Company tags pill indicators */}
                          {problem.companies && problem.companies.length > 0 && (
                            <div className="flex flex-wrap gap-1 mt-1.5">
                              {problem.companies.slice(0, 4).map((c) => (
                                <span
                                  key={c}
                                  className="text-4xs font-bold px-1.5 py-0.2 border border-slate-800 bg-slate-900/50 text-slate-500 rounded"
                                >
                                  {c}
                                </span>
                              ))}
                              {problem.companies.length > 4 && (
                                <span className="text-4xs font-semibold text-slate-650 pl-0.5">
                                  +{problem.companies.length - 4} more
                                </span>
                              )}
                            </div>
                          )}
                        </div>
                      </td>

                      {/* Platform */}
                      <td className="py-3 px-6 text-3xs font-extrabold uppercase tracking-wider text-slate-400">
                        {problem.platform}
                      </td>

                      {/* Difficulty */}
                      <td className="py-3 px-6">
                        <span className={`text-3xs font-extrabold px-2 py-0.5 border rounded-full ${diffColor}`}>
                          {problem.difficulty}
                        </span>
                      </td>

                      {/* Topic */}
                      <td className="py-3 px-6">
                        <span className="text-3xs font-semibold px-2 py-0.5 border border-slate-800 bg-slate-900/40 text-slate-400 rounded">
                          {problem.topic}
                        </span>
                      </td>

                      {/* AI Mentor launcher */}
                      <td className="py-3 px-6 text-center">
                        <button
                          onClick={() => {
                            setActiveProblemForAi(problem);
                            setIsAiOpen(true);
                          }}
                          className="rounded-xl p-2 text-slate-500 hover:bg-brand-500/10 hover:text-brand-400 transition-all focus:outline-none"
                          title="Clear doubts with AI Mentor"
                        >
                          <Sparkles size={14} />
                        </button>
                      </td>

                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Sliding AI Assistant Panel */}
      <AiAssistant
        problem={activeProblemForAi}
        isOpen={isAiOpen}
        onClose={() => {
          setIsAiOpen(false);
          setActiveProblemForAi(null);
        }}
      />
    </div>
  );
};

export default DsaSheets;
