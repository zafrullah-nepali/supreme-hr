import React from 'react';

interface Props {
  color: 'red' | 'yellow' | 'green' | 'blue';
  label: string;
}

const STYLES: Record<Props['color'], string> = {
  red: 'bg-red-50 text-red-700 ring-1 ring-red-200',
  yellow: 'bg-amber-50 text-amber-800 ring-1 ring-amber-200',
  green: 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200',
  blue: 'bg-sky-50 text-sky-700 ring-1 ring-sky-200',
};

export function ExpiryBadge({ color, label }: Props) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium whitespace-nowrap ${STYLES[color]}`}
    >
      <span
        className={`h-1.5 w-1.5 rounded-full ${
          color === 'red'
            ? 'bg-red-600'
            : color === 'yellow'
              ? 'bg-amber-500'
              : color === 'blue'
                ? 'bg-sky-600'
                : 'bg-emerald-600'
        }`}
      />
      {label}
    </span>
  );
}
