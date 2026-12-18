import React from 'react';

interface StatusBadgeProps {
  status: string;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status }) => {
  if (status === 'IN_DEVELOPMENT') {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-amber-500/15 text-amber-600 dark:text-amber-300 border border-amber-500/30 backdrop-blur-md">
        <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse"></span>
        In Progress
      </span>
    );
  }

  if (status === 'ARCHIVED') {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-zinc-500/15 text-zinc-600 dark:text-zinc-300 border border-zinc-500/30 backdrop-blur-md">
        <span className="w-1.5 h-1.5 rounded-full bg-zinc-400"></span>
        Archived
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30 backdrop-blur-md">
      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
      Completed
    </span>
  );
};
