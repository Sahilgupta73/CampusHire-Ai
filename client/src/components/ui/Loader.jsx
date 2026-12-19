import React from 'react';

/**
 * Accessible loading indicator supporting spinner and skeleton variants.
 */
export default function Loader({
  label = 'Loading content...',
  variant = 'spinner',
  size = 'md',
  className = '',
}) {
  const sizeClasses = {
    sm: 'h-4 w-4 border-2',
    md: 'h-8 w-8 border-[3px]',
    lg: 'h-12 w-12 border-4',
  };

  if (variant === 'skeleton') {
    return (
      <div
        role="status"
        aria-label={label}
        className={`space-y-3 animate-pulse ${className}`}
      >
        <div className="h-4 bg-slate-200 rounded w-3/4" />
        <div className="h-4 bg-slate-200 rounded w-1/2" />
        <div className="h-24 bg-slate-200 rounded w-full" />
        <span className="sr-only">{label}</span>
      </div>
    );
  }

  return (
    <div
      role="status"
      aria-label={label}
      className={`flex flex-col items-center justify-center gap-3 py-6 ${className}`}
    >
      <div
        className={`${sizeClasses[size] || sizeClasses.md} rounded-full border-slate-200 border-t-indigo-600 animate-spin`}
        aria-hidden="true"
      />
      <p className="text-sm font-medium text-slate-600">{label}</p>
      <span className="sr-only">{label}</span>
    </div>
  );
}
