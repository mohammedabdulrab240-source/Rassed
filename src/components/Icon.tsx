import React from 'react';

export type IconName =
  | 'house'
  | 'bolt'
  | 'chat'
  | 'drop'
  | 'trending'
  | 'chevron-right'
  | 'chevron-left'
  | 'chevron-down'
  | 'upload'
  | 'sun'
  | 'sensor'
  | 'check'
  | 'plus'
  | 'x'
  | 'send-rtl'
  | 'send-ltr'
  | 'flow'
  | 'valve'
  | 'trend-red';

interface IconProps {
  name: IconName;
  size?: number;
  className?: string;
  strokeWidth?: number;
}

export const Icon: React.FC<IconProps> = ({ name, size = 20, className = '', strokeWidth = 2 }) => {
  const common = {
    width: size,
    height: size,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    className,
    'aria-hidden': true as const,
  };

  switch (name) {
    case 'house':
      return (
        <svg {...common}>
          <path d="M3 10.5L12 3l9 7.5" />
          <path d="M5 9.5V20a1 1 0 0 0 1 1h4v-6h4v6h4a1 1 0 0 0 1-1V9.5" />
        </svg>
      );
    case 'bolt':
      return (
        <svg {...common}>
          <path d="M13 2L4 14h7l-1 8 9-12h-7l1-8z" />
        </svg>
      );
    case 'chat':
      return (
        <svg {...common}>
          <path d="M21 11.5a8.5 8.5 0 0 1-8.5 8.5c-1.4 0-2.7-.3-3.9-.9L3 21l1.9-5.3A8.5 8.5 0 1 1 21 11.5z" />
        </svg>
      );
    case 'drop':
      return (
        <svg {...common}>
          <path d="M12 2.5C12 2.5 6 9.5 6 14a6 6 0 0 0 12 0c0-4.5-6-11.5-6-11.5z" />
        </svg>
      );
    case 'trending':
      return (
        <svg {...common}>
          <polyline points="22 7 13.5 15.5 8.5 10.5 2 17" />
          <polyline points="16 7 22 7 22 13" />
        </svg>
      );
    case 'trend-red':
      return (
        <svg {...common}>
          <polyline points="22 7 13.5 15.5 8.5 10.5 2 17" />
          <polyline points="16 7 22 7 22 13" />
        </svg>
      );
    case 'chevron-right':
      return (
        <svg {...common}>
          <polyline points="9 6 15 12 9 18" />
        </svg>
      );
    case 'chevron-left':
      return (
        <svg {...common}>
          <polyline points="15 6 9 12 15 18" />
        </svg>
      );
    case 'chevron-down':
      return (
        <svg {...common}>
          <polyline points="6 9 12 15 18 9" />
        </svg>
      );
    case 'upload':
      return (
        <svg {...common}>
          <path d="M12 15V4" />
          <polyline points="7 9 12 4 17 9" />
          <path d="M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3" />
        </svg>
      );
    case 'sun':
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />
        </svg>
      );
    case 'sensor':
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="2.5" />
          <path d="M7.5 16.5a6.5 6.5 0 0 1 0-9" />
          <path d="M16.5 7.5a6.5 6.5 0 0 1 0 9" />
          <path d="M4.5 19.5a10.5 10.5 0 0 1 0-15" />
          <path d="M19.5 4.5a10.5 10.5 0 0 1 0 15" />
        </svg>
      );
    case 'check':
      return (
        <svg {...common}>
          <polyline points="5 12 10 17 19 8" />
        </svg>
      );
    case 'plus':
      return (
        <svg {...common}>
          <path d="M12 5v14M5 12h14" />
        </svg>
      );
    case 'x':
      return (
        <svg {...common}>
          <path d="M18 6L6 18M6 6l12 12" />
        </svg>
      );
    case 'send-rtl':
      return (
        <svg {...common}>
          <path d="M19 12H5" />
          <polyline points="12 5 5 12 12 19" />
        </svg>
      );
    case 'send-ltr':
      return (
        <svg {...common}>
          <path d="M5 12h14" />
          <polyline points="12 5 19 12 12 19" />
        </svg>
      );
    case 'flow':
      return (
        <svg {...common}>
          <rect x="3" y="8" width="18" height="8" rx="2" />
          <path d="M8 8V5h8v3" />
          <path d="M12 12h.01" />
        </svg>
      );
    case 'valve':
      return (
        <svg {...common}>
          <path d="M7 5h10" />
          <path d="M12 5v5" />
          <rect x="4" y="10" width="16" height="6" rx="2" />
          <path d="M9 16v3M15 16v3" />
        </svg>
      );
  }
};
