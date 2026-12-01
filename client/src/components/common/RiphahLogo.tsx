import React from 'react';

interface RiphahLogoProps {
  className?: string;
  variant?: 'full' | 'horizontal' | 'icon' | 'watermark';
  size?: 'sm' | 'md' | 'lg' | 'xl';
  lightText?: boolean;
}

export const RiphahLogo: React.FC<RiphahLogoProps> = ({
  className = '',
  variant = 'horizontal',
  size = 'md',
  lightText = false,
}) => {
  const imageSizes = {
    sm: 'h-8 w-8',
    md: 'h-10 w-10',
    lg: 'h-14 w-14',
    xl: 'h-20 w-20',
  };

  const textSizes = {
    sm: { title: 'text-sm', sub: 'text-[9px]', tag: 'text-[8px]' },
    md: { title: 'text-base', sub: 'text-[10px]', tag: 'text-[9px]' },
    lg: { title: 'text-xl', sub: 'text-xs', tag: 'text-[10px]' },
    xl: { title: 'text-2xl', sub: 'text-sm', tag: 'text-xs' },
  };

  // Official Logo Image from University Assets
  const LogoImage = ({ customClass = '' }: { customClass?: string }) => (
    <div className={`relative flex items-center justify-center shrink-0 rounded-xl overflow-hidden bg-white p-0.5 shadow-sm border border-amber-300/40 ${customClass || imageSizes[size]}`}>
      <img
        src="/images/riphah-logo.png"
        alt="Riphah International University Official Crest"
        className="w-full h-full object-contain"
      />
    </div>
  );

  if (variant === 'icon') {
    return (
      <div className={`inline-flex items-center justify-center ${className}`}>
        <LogoImage />
      </div>
    );
  }

  if (variant === 'watermark') {
    return (
      <div className={`pointer-events-none select-none opacity-5 dark:opacity-[0.03] ${className}`}>
        <img
          src="/images/riphah-logo.png"
          alt="Watermark"
          className="w-full h-full object-contain"
        />
      </div>
    );
  }

  const textColorClass = lightText 
    ? 'text-white' 
    : 'text-slate-900 dark:text-white';

  if (variant === 'full') {
    return (
      <div className={`flex flex-col items-center text-center gap-2.5 ${className}`}>
        <LogoImage customClass={imageSizes[size]} />
        <div className="flex flex-col items-center">
          <span className={`font-serif tracking-widest font-extrabold uppercase ${textSizes[size].title} text-sky-950 dark:text-amber-300`}>
            RIPHAH
          </span>
          <span className={`tracking-wider font-bold uppercase ${textSizes[size].sub} ${textColorClass}`}>
            INTERNATIONAL UNIVERSITY
          </span>
          <span className={`italic font-serif tracking-wide ${textSizes[size].tag} text-amber-700 dark:text-amber-400 mt-0.5`}>
            Learning Today, Leading Tomorrow.
          </span>
        </div>
      </div>
    );
  }

  // Horizontal variant (for Navbar, Sidebar, Card headers)
  return (
    <div className={`inline-flex items-center gap-3 ${className}`}>
      <LogoImage />
      <div className="flex flex-col leading-tight">
        <div className="flex items-center gap-1.5">
          <span className={`font-serif font-black tracking-widest uppercase text-sky-950 dark:text-amber-300 ${textSizes[size].title}`}>
            RIPHAH
          </span>
          <span className="h-3 w-[1px] bg-amber-500/50 hidden sm:block" />
          <span className={`font-bold tracking-tight text-xs uppercase hidden sm:inline ${textColorClass}`}>
            International University
          </span>
        </div>
        <span className="text-[9px] font-serif italic text-amber-700 dark:text-amber-400 tracking-wide hidden md:block">
          Learning Today, Leading Tomorrow.
        </span>
      </div>
    </div>
  );
};
