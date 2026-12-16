import React from 'react';

interface StatusTextProps {
  status: string;
  type?: 'client' | 'loan' | 'payment' | 'risk' | 'document' | 'general';
}

/**
 * Anti-Pill compliant status text renderer.
 * Strictly adheres to Universal Design Constitution:
 * NO colored capsule pills or candy badges. Uses clean unboxed text with subtle semantic marker.
 */
export const StatusText: React.FC<StatusTextProps> = ({ status, type = 'general' }) => {
  const normalized = status.toLowerCase().replace(/_/g, ' ');

  let colorClass = 'text-slate-600';
  let symbol = '—';

  if (
    normalized === 'active' ||
    normalized === 'verified' ||
    normalized === 'low' ||
    normalized === 'paid'
  ) {
    colorClass = 'text-emerald-700';
    symbol = '✓';
  } else if (
    normalized === 'overdue' ||
    normalized === 'high' ||
    normalized === 'defaulted' ||
    normalized === 'flagged'
  ) {
    colorClass = 'text-rose-700';
    symbol = '⚠';
  } else if (
    normalized === 'medium' ||
    normalized === 'pending' ||
    normalized === 'pending verification' ||
    normalized === 'matured'
  ) {
    colorClass = 'text-amber-700';
    symbol = '⏳';
  } else if (
    normalized === 'closed' ||
    normalized === 'archived' ||
    normalized === 'withdrawn'
  ) {
    colorClass = 'text-slate-500';
    symbol = '▪';
  }

  const capitalize = (str: string) =>
    str.charAt(0).toUpperCase() + str.slice(1);

  return (
    <span className={`inline-flex items-center gap-1.5 text-xs font-semibold ${colorClass}`}>
      <span className="text-[10px] leading-none" aria-hidden="true">
        {symbol}
      </span>
      <span>{capitalize(normalized)}</span>
    </span>
  );
};
