import React, {useState} from 'react';
import {LeaderProfile} from '../types/bumsa';

interface ConcernedLeadersStripProps {
  leaders: LeaderProfile[];
  label?: string;
  compact?: boolean;
}

export const ConcernedLeadersStrip: React.FC<ConcernedLeadersStripProps> = ({
  leaders,
  label = 'Concerned Office',
  compact = false,
}) => {
  const [failed, setFailed] = useState<Record<string, boolean>>({});
  if (leaders.length === 0) return null;

  return (
    <div className={compact ? 'space-y-1.5' : 'space-y-2'}>
      <p className="text-[11px] font-semibold uppercase tracking-wider text-stone-500 dark:text-zinc-400">
        {label}
      </p>
      <div className="flex flex-wrap gap-2">
        {leaders.map((leader) => {
          const initials = leader.fullName
            .split(' ')
            .filter(Boolean)
            .slice(0, 2)
            .map((p) => p[0])
            .join('')
            .toUpperCase();
          const showPhoto = Boolean(leader.photoUrl) && !failed[leader.id];
          return (
            <div
              key={leader.id}
              className={`inline-flex items-center gap-2 rounded-lg border border-stone-200 dark:border-zinc-700 bg-[#FAF8F4] dark:bg-zinc-900/70 ${
                compact ? 'px-2 py-1' : 'px-2.5 py-1.5'
              }`}
            >
              <div
                className={`${
                  compact ? 'w-5 h-5' : 'w-6 h-6'
                } rounded-full overflow-hidden border border-stone-200 dark:border-zinc-700 bg-emerald-50 dark:bg-emerald-950/50 shrink-0 flex items-center justify-center`}
              >
                {showPhoto ? (
                  <img
                    src={leader.photoUrl}
                    alt={leader.fullName}
                    referrerPolicy="no-referrer"
                    onError={() => setFailed((prev) => ({...prev, [leader.id]: true}))}
                    className="w-full h-full object-cover object-top"
                  />
                ) : (
                  <span className="text-[9px] font-semibold text-[#14532D] dark:text-emerald-300">
                    {initials}
                  </span>
                )}
              </div>
              <div className="min-w-0 leading-tight">
                <p
                  className={`${
                    compact ? 'text-[11px]' : 'text-xs'
                  } font-semibold text-stone-900 dark:text-zinc-100 whitespace-nowrap`}
                >
                  {leader.fullName}
                </p>
                <p className="text-[10px] text-[#14532D] dark:text-emerald-400 font-medium whitespace-nowrap">
                  {leader.title}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
