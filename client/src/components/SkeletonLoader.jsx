import React from 'react';

export const CardSkeleton = () => (
  <div className="glass-panel animate-shimmer rounded-2xl p-6 h-32 flex flex-col justify-between">
    <div className="h-4 bg-slate-700 bg-opacity-40 rounded w-1/3"></div>
    <div className="h-8 bg-slate-700 bg-opacity-40 rounded w-2/3"></div>
    <div className="h-3 bg-slate-700 bg-opacity-40 rounded w-1/2"></div>
  </div>
);

export const ChartSkeleton = () => (
  <div className="glass-panel animate-shimmer rounded-2xl p-6 h-80 flex flex-col justify-between">
    <div className="h-5 bg-slate-700 bg-opacity-40 rounded w-1/4 mb-4"></div>
    <div className="flex-1 w-full bg-slate-700 bg-opacity-20 rounded-lg flex items-end justify-around p-4 space-x-2">
      <div className="h-1/3 bg-slate-700 bg-opacity-40 rounded w-8"></div>
      <div className="h-2/3 bg-slate-700 bg-opacity-40 rounded w-8"></div>
      <div className="h-1/2 bg-slate-700 bg-opacity-40 rounded w-8"></div>
      <div className="h-4/5 bg-slate-700 bg-opacity-40 rounded w-8"></div>
      <div className="h-3/4 bg-slate-700 bg-opacity-40 rounded w-8"></div>
    </div>
  </div>
);

export const TableSkeleton = ({ rows = 5 }) => (
  <div className="glass-panel animate-shimmer rounded-2xl p-6 w-full space-y-4">
    <div className="h-5 bg-slate-700 bg-opacity-40 rounded w-1/5 mb-4"></div>
    <div className="space-y-3">
      {Array.from({ length: rows }).map((_, idx) => (
        <div key={idx} className="flex justify-between items-center py-2 border-b border-slate-800 border-opacity-40">
          <div className="h-4 bg-slate-700 bg-opacity-40 rounded w-1/3"></div>
          <div className="h-4 bg-slate-700 bg-opacity-40 rounded w-1/6"></div>
          <div className="h-4 bg-slate-700 bg-opacity-40 rounded w-12"></div>
        </div>
      ))}
    </div>
  </div>
);
export default CardSkeleton;
