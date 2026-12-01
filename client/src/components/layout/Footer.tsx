import React from 'react';

export const Footer: React.FC = () => {
  return (
    <footer className="border-t border-slate-200 bg-white/80 py-4 px-6 text-center text-xs text-slate-500 backdrop-blur dark:border-slate-800 dark:bg-slate-900/80 dark:text-slate-400 transition-colors">
      <div className="flex flex-col sm:flex-row items-center justify-between gap-2 max-w-7xl mx-auto">
        <p className="font-serif">© 2026 Riphah International University — Smart Learning & Management Portal</p>
        <p className="text-amber-600 dark:text-amber-400 font-semibold font-serif italic">Learning Today, Leading Tomorrow.</p>
      </div>
    </footer>
  );
};
