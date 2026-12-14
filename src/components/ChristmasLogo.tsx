import type { LogoPreset } from '../types/doorprize';

interface ChristmasLogoProps {
  preset: LogoPreset;
  customLogoDataUrl: string | null;
  className?: string;
}

export function ChristmasLogo({
  preset,
  customLogoDataUrl,
  className = 'h-6 w-6',
}: ChristmasLogoProps) {
  if (preset === 'custom' && customLogoDataUrl) {
    return (
      <img
        src={customLogoDataUrl}
        alt="Logo Acara"
        className={`${className} rounded-lg object-contain`}
      />
    );
  }

  switch (preset) {
    case 'tree':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
          <path d="M12 2L13.1 4.6L15.8 4.8L13.7 6.5L14.4 9.1L12 7.6L9.6 9.1L10.3 6.5L8.2 4.8L10.9 4.6L12 2Z" />
          <path d="M12 7L6.5 13.5H9.5L5.5 18.5H18.5L14.5 13.5H17.5L12 7Z" />
          <rect x="10.5" y="18.5" width="3" height="3.5" rx="0.5" />
        </svg>
      );
    case 'gift':
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={className}
          aria-hidden="true"
        >
          <rect x="3" y="8" width="18" height="4" rx="1" />
          <path d="M12 8v13" />
          <path d="M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7" />
          <path d="M7.5 8a2.5 2.5 0 0 1 0-5A4.8 8 0 0 1 12 8a4.8 8 0 0 1 4.5-5 2.5 2.5 0 0 1 0 5" />
        </svg>
      );
    case 'bell':
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={className}
          aria-hidden="true"
        >
          <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
          <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
          <circle cx="12" cy="2.5" r="1" fill="currentColor" />
        </svg>
      );
    case 'snowflake':
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={className}
          aria-hidden="true"
        >
          <line x1="12" y1="2" x2="12" y2="22" />
          <line x1="3.34" y1="7" x2="20.66" y2="17" />
          <line x1="20.66" y1="7" x2="3.34" y2="17" />
          <path d="M9.5 4.5L12 7l2.5-2.5" />
          <path d="M9.5 19.5L12 17l2.5 2.5" />
          <path d="M4.5 10.5L7 9.5 6 6.8" />
          <path d="M19.5 13.5L17 14.5l1 2.7" />
        </svg>
      );
    case 'star':
    default:
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
          <path d="M12 2.2l2.9 6.2 6.8.9-5 4.7 1.3 6.7-6-3.3-6 3.3 1.3-6.7-5-4.7 6.8-.9L12 2.2z" />
        </svg>
      );
  }
}
