import React from 'react';

export interface SegmentedTabItem<T extends string | number> {
  value: T;
  label: string;
  dotColor?: 'red' | 'orange' | 'amber' | 'green';
}

interface SegmentedTabsProps<T extends string | number> {
  items: SegmentedTabItem<T>[];
  value: T;
  onChange: (value: T) => void;
  className?: string;
}

const DOT_COLOR_CLASS = {
  red: 'bg-[#D92D20]',
  orange: 'bg-[#F79009]',
  amber: 'bg-[#B54708]',
  green: 'bg-[#087443]',
};

export function SegmentedTabs<T extends string | number>({
  items,
  value,
  onChange,
  className = '',
}: SegmentedTabsProps<T>) {
  return (
    <div
      role="tablist"
      className={`flex items-center gap-1 p-1 rounded-[12px] bg-[#EEF1F0] ${className}`}
    >
      {items.map((item) => {
        const active = item.value === value;
        return (
          <button
            key={String(item.value)}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(item.value)}
            className={`flex-1 min-h-[40px] px-2.5 py-2 rounded-[9px] text-[13px] font-bold transition-colors flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer ${
              active
                ? 'bg-white text-[#17211F] shadow-[0_1px_2px_rgba(23,33,31,0.08)]'
                : 'text-[#5B6763] hover:text-[#17211F]'
            }`}
          >
            {item.dotColor && (
              <span className={`w-2 h-2 rounded-full shrink-0 ${DOT_COLOR_CLASS[item.dotColor]}`} />
            )}
            <span>{item.label}</span>
          </button>
        );
      })}
    </div>
  );
}
