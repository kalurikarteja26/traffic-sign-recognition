import React from 'react';

interface EmptyStateProps {
  icon: string;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  icon,
  title,
  description,
  actionLabel,
  onAction,
}) => (
  <div className="titanium-card p-10 text-center flex flex-col items-center justify-center gap-3 max-w-lg mx-auto my-6">
    <div className="w-14 h-14 rounded-2xl bg-[#C9A45C]/12 border border-[#C9A45C]/30 flex items-center justify-center text-[#E2C27D]">
      <span className="material-symbols-outlined text-3xl">{icon}</span>
    </div>
    <h3 className="font-heading text-2xl font-semibold text-[#F5EFE6] mt-1">{title}</h3>
    <p className="text-sm text-[#B9AFA0] leading-relaxed max-w-sm">{description}</p>
    {actionLabel && onAction && (
      <button onClick={onAction} className="btn-primary text-xs px-5 py-2.5 mt-2">
        {actionLabel}
      </button>
    )}
  </div>
);
