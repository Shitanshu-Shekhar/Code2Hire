import React, { useState } from 'react';
import { Compass, Calendar, CheckSquare, Briefcase, Award, Plus, Sparkles, Map, RefreshCw } from 'lucide-react';
import { api } from '../services/api';
import GlassCard from '../components/GlassCard';

export const Roadmaps = () => {
  const [activeRoadmap, setActiveRoadmap] = useState('3month');
  const [scheduleStatus, setScheduleStatus] = useState({ id: null, msg: '' });

  const roadmaps = {
    '3month': {
      title: '3-Month Placement Blueprint',
      subtitle: 'Accelerated track for product-service hybrid placement seasons',
      desc: 'Optimal timeline for students with intermediate syntax knowledge preparing for active drives starting in 90 days. Focuses on core structures and high-yield patterns.',
      sheets: ['Blind 75', 'Striver SDE Sheet'],
      milestones: [
        {
          week: 'Weeks 1-2: Hashing & Pointer Logic',
          daily: 'Solve 2 Arrays & Hashing questions daily.',
          weekly: 'Master Two Sum, Two Pointers (3Sum), Sliding Window patterns.',
          mock: 'Dynamic Arrays & Maps Mock (schedule for Saturday at 4 PM)'
        },
        {
          week: 'Weeks 3-4: Node Chains & Stacks',
          daily: 'Complete 2 Linked List and 1 Stack problem daily.',
          weekly: 'Reversing lists, cycle detections, Valid Parentheses implementations.',
          mock: 'Linear Data Structures Mock (schedule for Saturday at 4 PM)'
        },
        {
          week: 'Weeks 5-8: Trees, BST, Graphs',
          daily: 'Solve 2 Tree and 1 Graph problem daily.',
          weekly: 'Vertical order traversals, LCA algorithms, BFS/DFS traversal codes.',
          mock: 'Hierarchical Structures Mock (schedule for Saturday at 4 PM)'
        },
        {
          week: 'Weeks 9-12: Recursion & Optimization (DP)',
          daily: 'Solve 2 DP/Recursion problems daily. Focus on Coin Change, LCS.',
          weekly: '0/1 Knapsack, Longest Increasing Subsequences, Backtracking setups.',
          mock: 'Advanced Optimization Mock (schedule for Saturday at 4 PM)'
        }
      ]
    },
    '6month': {
      title: '6-Month Comprehensive Masterclass',
      subtitle: 'Deep-dive blueprint to master computer science fundamentals',
      desc: 'Designed for early preppers looking to build deep conceptual roots and solve complex, non-standard structural problems from scratch.',
      sheets: ['Striver A2Z DSA Sheet', 'NeetCode 150'],
      milestones: [
        {
          week: 'Month 1: Arrays, Math & Hashing Masteries',
          daily: 'Solve 3 problems daily. Analyze time & space variations.',
          weekly: 'Master Kadane\'s, Merge Intervals, Product Except Self, and Number Theory.',
          mock: 'Comprehensive Array & Math Mock'
        },
        {
          week: 'Month 2: Linear Data structures & Strings',
          daily: 'Complete 3 String / Linked List / Stack problems daily.',
          weekly: 'Solve LRU Cache, String Compressions, KMP string pattern matching.',
          mock: 'Strings & Linked Lists Master Class Mock'
        },
        {
          week: 'Months 3-4: Non-linear Structures & Heaps',
          daily: 'Solve 2 Tree, 1 Heap, and 1 BST problem daily.',
          weekly: 'BST Iterators, Serializations, Median in stream heap logic.',
          mock: 'Non-linear DS Intermediate Mock'
        },
        {
          week: 'Month 5: Advanced Graphs & DSU',
          daily: 'Solve 2 Graph problems daily. Focus on shortest paths.',
          weekly: 'Dijkstra, Bellman-Ford, Kruskal\'s MST, and Disjoint Set Unions.',
          mock: 'Advanced Graphs & Network Delay Mock'
        },
        {
          week: 'Month 6: Dynamic Programming & Math',
          daily: 'Solve 2 DP and 1 Backtracking problem daily.',
          weekly: 'Matrix Chain Multiplications, Partition DP, N-Queens puzzles.',
          mock: 'Full syllabus placement simulation Mock'
        }
      ]
    },
    'product': {
      title: 'Tier-1 Product Company Roadmap',
      subtitle: 'FAANG-level targets focusing on advanced structures & algorithms',
      desc: 'Designed to crack interviews at Google, Amazon, Uber, Atlassian, and top product start-ups. Heavy emphasis on Advanced Graphs, DP, and System Design concepts.',
      sheets: ['NeetCode 150', 'Top 100 LeetCode Problems'],
      milestones: [
        {
          week: 'Phase 1: Advanced Pointer & Matrix logic',
          daily: 'Solve 3 medium/hard problems daily.',
          weekly: 'Master Container with Most Water, Sliding Window Maximums, Rotate Matrix.',
          mock: 'Tier-1 Matrix & Arrays Mock'
        },
        {
          week: 'Phase 2: Complex Nodes & Priority Trees',
          daily: 'Solve 2 BST and 2 Heap problems daily.',
          weekly: 'Serialize/Deserialize Trees, Merge K Sorted Lists, Median in Stream.',
          mock: 'Priority Queues & Trees Mock'
        },
        {
          week: 'Phase 3: Graph Networks & Disjoint Sets',
          daily: 'Solve 3 graph problems daily. Focus on Hard/DFS.',
          weekly: 'Alien Dictionary, Bipartite verification, Tarjan\'s bridges.',
          mock: 'FAANG Graph Networks Simulation Mock'
        },
        {
          week: 'Phase 4: Multi-Dimensional DP & Backtracking',
          daily: 'Solve 3 DP/Backtracking problems daily. Master Sudoku Solver.',
          weekly: 'Word Search II, Burst Balloons, Palindrome Partitionings.',
          mock: 'FAANG Hard DP & Backtracking Mock'
        }
      ]
    },
    'service': {
      title: 'Service-Based Recruiter Roadmap',
      subtitle: 'Structured path for TCS, Infosys, Wipro, Accenture, Cognizant',
      desc: 'Focused on coding foundations, array/string manipulation, sorting algorithms, and logical quantitative reasoning blocks to clear company qualifiers.',
      sheets: ['Top 100 GeeksforGeeks Problems'],
      milestones: [
        {
          week: 'Phase 1: Array Mechanics & Basic Hashing',
          daily: 'Solve 2 easy problems daily. Focus on loops and array iterations.',
          weekly: 'Master Single Number, Remove Duplicates, Intersection of arrays.',
          mock: 'Basic Arrays & Loops Mock'
        },
        {
          week: 'Phase 2: String Manipulations & Patterns',
          daily: 'Solve 2 easy strings problems daily.',
          weekly: 'Longest Common Prefix, Valid Anagrams, Reverse Words.',
          mock: 'String Parsing & Anagrams Mock'
        },
        {
          week: 'Phase 3: Linked Lists & Recursion Basics',
          daily: 'Solve 1 Linked List and 1 Recursion problem daily.',
          weekly: 'Middle of list, merge two sorted lists, Fibonacci recursion.',
          mock: 'Linear Structures and Logic Mock'
        },
        {
          week: 'Phase 4: Quantitative Aptitude & Basic Search',
          daily: 'Resolve 10 Aptitude questions + 1 Binary Search daily.',
          weekly: 'Time-speed-distance ratios, Profit & Loss formulas, Linear/Binary search.',
          mock: 'Service Prep Complete Qualifier Simulation'
        }
      ]
    }
  };

  // Add mock schedule to Contest Calendar dynamically
  const handleScheduleMock = async (milestoneIdx, milestone) => {
    setScheduleStatus({ id: milestoneIdx, msg: 'Scheduling...' });
    
    // Default mock contest structure
    const dateVal = new Date();
    dateVal.setDate(dateVal.getDate() + 3); // Schedule for 3 days from now
    dateVal.setHours(16, 0, 0, 0); // 4:00 PM

    const contestPayload = {
      title: `Roadmap Mock: ${milestone.mock}`,
      platform: 'LeetCode',
      date: dateVal,
      link: 'https://leetcode.com/contest/'
    };

    try {
      const res = await api.createContest(contestPayload);
      if (res.success) {
        setScheduleStatus({ id: milestoneIdx, msg: '✅ Scheduled!' });
        setTimeout(() => setScheduleStatus({ id: null, msg: '' }), 3000);
      } else {
        setScheduleStatus({ id: milestoneIdx, msg: 'Error scheduling mock.' });
      }
    } catch (e) {
      setScheduleStatus({ id: milestoneIdx, msg: 'Server offline.' });
    }
  };

  const activeData = roadmaps[activeRoadmap];

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-white md:text-3xl flex items-center space-x-2">
          <Map size={24} className="text-brand-400" />
          <span>Placement Roadmaps</span>
        </h1>
        <p className="text-sm text-slate-400 mt-1">
          Structured preparation blueprints designed to maximize consistency and target major tech employers.
        </p>
      </div>

      {/* Tabs selectors */}
      <div className="flex space-x-2 border-b border-slate-800/80 pb-px">
        {[
          { id: '3month', label: '3-Month Accelerated' },
          { id: '6month', label: '6-Month Comprehensive' },
          { id: 'product', label: 'Product-Based' },
          { id: 'service', label: 'Service-Based' },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => {
              setActiveRoadmap(tab.id);
              setScheduleStatus({ id: null, msg: '' });
            }}
            className={`pb-3.5 text-sm font-bold border-b-2 transition-all px-4 ${
              activeRoadmap === tab.id
                ? 'border-brand-500 text-brand-400 font-extrabold'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* active details card */}
      <GlassCard className="border-l-4 border-l-brand-500 py-6 px-8 flex flex-col md:flex-row items-start justify-between gap-6">
        <div className="space-y-2 flex-grow max-w-2xl">
          <span className="text-xxs font-bold uppercase tracking-widest text-brand-400 flex items-center space-x-1.5">
            <Sparkles size={12} />
            <span>Path Spotlight</span>
          </span>
          <h2 className="text-xl font-extrabold text-white">{activeData.title}</h2>
          <p className="text-xs text-slate-400 leading-relaxed">{activeData.desc}</p>
        </div>

        <div className="flex flex-col space-y-1.5 flex-shrink-0 min-w-[200px] border border-slate-800/80 bg-slate-950/20 p-4 rounded-xl">
          <span className="text-xxs font-bold text-slate-500 uppercase tracking-wider">Recommended Sheets:</span>
          {activeData.sheets.map((sheet, sIdx) => (
            <div key={sIdx} className="flex items-center space-x-2 text-xs font-bold text-slate-300">
              <span className="h-1.5 w-1.5 rounded-full bg-brand-500"></span>
              <span>{sheet}</span>
            </div>
          ))}
        </div>
      </GlassCard>

      {/* Milestones timeline list */}
      <div className="space-y-6">
        <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest">Timeline Milestones</h3>
        
        <div className="relative border-l border-slate-800/80 ml-4 pl-8 space-y-8">
          {activeData.milestones.map((m, idx) => (
            <div key={idx} className="relative">
              {/* timeline node icon */}
              <span className="absolute -left-12 top-0 flex h-8 w-8 items-center justify-center rounded-full bg-slate-900 border border-slate-800 text-brand-400 font-extrabold text-xs">
                {idx + 1}
              </span>

              {/* milestone details card */}
              <GlassCard className="p-6 space-y-4 hover:border-slate-850">
                <h4 className="text-sm font-bold text-white border-b border-slate-800/40 pb-2 flex items-center space-x-2">
                  <Compass size={14} className="text-brand-400" />
                  <span>{m.week}</span>
                </h4>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Daily Target */}
                  <div className="flex items-start space-x-2.5">
                    <CheckSquare size={16} className="text-slate-500 flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="text-xxs font-bold text-slate-500 uppercase">Daily Goal Target</p>
                      <p className="text-xs text-slate-300 mt-0.5 leading-relaxed">{m.daily}</p>
                    </div>
                  </div>

                  {/* Weekly Target */}
                  <div className="flex items-start space-x-2.5">
                    <CheckSquare size={16} className="text-slate-500 flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="text-xxs font-bold text-slate-500 uppercase">Weekly Focus & Sheets</p>
                      <p className="text-xs text-slate-300 mt-0.5 leading-relaxed">{m.weekly}</p>
                    </div>
                  </div>
                </div>

                {/* Mock interview scheduling details */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-900/30 border border-slate-850 p-3 rounded-xl">
                  <div className="flex items-center space-x-2.5 text-slate-400">
                    <Calendar size={14} className="text-cyanCustom flex-shrink-0" />
                    <div>
                      <p className="text-3xs font-extrabold text-slate-500 uppercase">Mock Interview Target</p>
                      <p className="text-xxs font-semibold mt-0.5">{m.mock}</p>
                    </div>
                  </div>

                  <button
                    onClick={() => handleScheduleMock(idx, m)}
                    className="glass-btn-secondary text-3xs py-1.5 px-3 self-end sm:self-auto flex items-center space-x-1.5"
                  >
                    <Plus size={10} />
                    <span>{scheduleStatus.id === idx ? scheduleStatus.msg : 'Add to Calendar'}</span>
                  </button>
                </div>

              </GlassCard>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
};

export default Roadmaps;
