import React from 'react';
import { useApp } from '../context/AppContext';
import { MonthSelector } from './MonthSelector';
import { Wallet, Sun, Moon, Download, WifiOff, Sparkles } from 'lucide-react';

export const Header: React.FC = () => {
  const {
    settings,
    updateSettingsData,
    isOnline,
    canInstall,
    triggerInstallPrompt,
    settings: { hasDemoData },
    removeDemoData,
    setActiveTab,
  } = useApp();

  const toggleTheme = () => {
    const isDark = document.documentElement.classList.contains('dark');
    updateSettingsData({ theme: isDark ? 'light' : 'dark' });
  };

  return (
    <header className="sticky top-0 z-20 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-b border-slate-200/90 dark:border-slate-800/90 px-3.5 sm:px-6 py-2.5 transition-colors">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-3">
        {/* Mobile Brand / Title */}
        <div className="flex items-center gap-2.5">
          <div className="lg:hidden flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-emerald-500 to-teal-700 flex items-center justify-center text-white shadow-xs">
              <Wallet className="w-3.5 h-3.5" />
            </div>
            <span className="font-display font-extrabold text-sm text-slate-900 dark:text-white tracking-tight">
              Pocket Expense
            </span>
          </div>

          {/* Month Selector for larger screens */}
          <div className="hidden sm:block">
            <MonthSelector />
          </div>
        </div>

        {/* Month Selector on mobile screen */}
        <div className="sm:hidden">
          <MonthSelector compact />
        </div>

        {/* Right Action Icons */}
        <div className="flex items-center gap-1.5">
          {/* Offline indicator */}
          {!isOnline && (
            <div className="flex items-center gap-1 px-2 py-0.5 rounded-lg bg-amber-50 dark:bg-amber-950/60 border border-amber-200 dark:border-amber-900 text-amber-700 dark:text-amber-300 text-[11px] font-semibold">
              <WifiOff className="w-3 h-3" />
              <span className="hidden xs:inline">Offline</span>
            </div>
          )}

          {/* Demo Data Banner/Button if demo data is present */}
          {hasDemoData && (
            <button
              type="button"
              onClick={removeDemoData}
              className="hidden md:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 border border-slate-200/60 dark:border-slate-700/60 transition-colors"
              title="Clear sample data to start fresh"
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-500" />
              <span>Demo Mode (Clear)</span>
            </button>
          )}

          {/* PWA Install Button on mobile header */}
          {canInstall && (
            <button
              type="button"
              onClick={triggerInstallPrompt}
              className="inline-flex lg:hidden items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold bg-emerald-600 text-white shadow-xs hover:bg-emerald-700 transition-colors"
            >
              <Download className="w-3 h-3" />
              <span className="hidden sm:inline">Install</span>
            </button>
          )}

          {/* Theme Switcher on mobile header */}
          <button
            type="button"
            onClick={toggleTheme}
            className="lg:hidden p-1.5 rounded-lg text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            aria-label="Toggle theme"
          >
            <Sun className="w-4 h-4 hidden dark:block text-amber-400" />
            <Moon className="w-4 h-4 block dark:hidden text-slate-600" />
          </button>
        </div>
      </div>
    </header>
  );
};
