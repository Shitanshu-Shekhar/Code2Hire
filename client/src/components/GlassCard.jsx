import React from 'react';

export const GlassCard = ({ children, className = '', glow = '', ...props }) => {
  let glowClass = '';
  if (glow === 'violet') glowClass = 'neon-glow-violet';
  if (glow === 'cyan') glowClass = 'neon-glow-cyan';
  if (glow === 'emerald') glowClass = 'neon-glow-emerald';

  return (
    <div
      className={`glass-panel rounded-2xl p-6 ${glowClass} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
};

export default GlassCard;
