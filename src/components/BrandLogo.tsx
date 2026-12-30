import { useState } from 'react';

export const APP_LOGO_URL = '/src/assets/images/samantha_brand_logo_1798611646649.jpg';

interface BrandLogoProps {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<BrandLogoProps['size']>, string> = {
  sm: 'h-7 w-7 rounded-lg',
  md: 'h-9 w-9 rounded-xl',
  lg: 'h-16 w-16 rounded-2xl',
};

export function BrandLogo({ size = 'sm', className = '' }: BrandLogoProps) {
  const [hasError, setHasError] = useState(false);

  if (hasError) {
    return (
      <span
        aria-hidden="true"
        className={`inline-flex shrink-0 items-center justify-center bg-gradient-to-br from-pink-600 to-rose-400 text-white shadow-sm ${SIZE_CLASSES[size]} ${className}`}
      >
        <svg viewBox="0 0 32 32" className="h-[70%] w-[70%]" fill="none">
          <path
            d="M16 2.5 27.5 16 16 29.5 4.5 16 16 2.5Z"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <rect
            x="11"
            y="9.5"
            width="10"
            height="13"
            rx="1.8"
            stroke="currentColor"
            strokeWidth="1.8"
          />
          <line x1="13" y1="16" x2="19" y2="16" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      </span>
    );
  }

  return (
    <img
      src={APP_LOGO_URL}
      alt="Logo SAMANTHA ANALISE GRADUATION"
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={`shrink-0 object-cover border border-pink-200/80 bg-[#FFF7FA] shadow-xs dark:border-pink-800/60 ${SIZE_CLASSES[size]} ${className}`}
    />
  );
}
