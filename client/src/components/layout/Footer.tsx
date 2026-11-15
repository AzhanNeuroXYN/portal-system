import React from 'react';

export const Footer: React.FC = () => {
  return (
    <footer className="border-t border-slate-200 bg-white py-4 px-6 text-center text-xs text-slate-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400 transition-colors">
      <div className="flex flex-col sm:flex-row items-center justify-between gap-2">
        <p>© 2026 SmartUni — AI-Powered Smart University Management & Learning Portal (Final Year Project)</p>
        <p className="text-emerald-600 dark:text-emerald-400 font-semibold">Step 14 Complete (System Finalized & Production Ready)</p>
      </div>
    </footer>
  );
};
