import React from 'react';
import { useApp } from '../context/AppContext';
import { ActiveTab } from '../types';
import {
  LayoutDashboard,
  PlusCircle,
  Receipt,
  PieChart,
  Repeat,
  BarChart3,
  Settings,
  Wallet,
  Sparkles,
  Download,
  WifiOff,
  Sun,
  Moon,
} from 'lucide-react';
import { formatCurrency } from '../lib/formatters';

export const Sidebar: React.FC = () => {
  const {
    activeTab,
    setActiveTab,
    availableBalance,
    totalSpending,
    settings,
    updateSettingsData,
    isOnline,
    canInstall,
    triggerInstallPrompt,
    setEditingExpense,
  } = useApp();

  const navItems: Array<{ id: ActiveTab; label: string; icon: React.FC<any>; badge?: string }> = [
    { id: 'home', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'add', label: 'Add Expense', icon: PlusCircle },
    { id: 'expenses', label: 'All Expenses', icon: Receipt },
    { id: 'budget', label: 'Budget Planner', icon: PieChart },
    { id: 'recurring', label: 'Recurring Bills', icon: Repeat },
    { id: 'reports', label: 'Analytics & Reports', icon: BarChart3 },
    { id: 'settings', label: 'Settings & Data', icon: Settings },
  ];

  const handleTabClick = (tab: ActiveTab) => {
    if (tab === 'add') {
      setEditingExpense(null);
    }
    setActiveTab(tab);
  };

  const toggleTheme = () => {
    const isDark = document.documentElement.classList.contains('dark');
    updateSettingsData({ theme: isDark ? 'light' : 'dark' });
  };

  return (
    <aside className="hidden lg:flex flex-col w-72 shrink-0 bg-white dark:bg-slate-900 border-r border-slate-200/80 dark:border-slate-800/80 h-screen sticky top-0 z-30 transition-colors">
      {/* Brand Header */}
      <div className="p-5 border-b border-slate-200/80 dark:border-slate-800/80">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-700 flex items-center justify-center text-white shadow-xs">
              <Wallet className="w-4 h-4" />
            </div>
            <div>
              <h1 className="font-display font-extrabold text-base text-slate-900 dark:text-white tracking-tight leading-tight">
                Pocket Expense
              </h1>
              <p className="text-[10px] font-semibold text-emerald-600 dark:text-emerald-400 flex items-center gap-1 uppercase tracking-wider">
                <span>100% Local & Private</span>
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={toggleTheme}
            className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            title="Toggle theme"
            aria-label="Toggle theme"
          >
            <Sun className="w-4 h-4 hidden dark:block text-amber-400" />
            <Moon className="w-4 h-4 block dark:hidden text-slate-600" />
          </button>
        </div>

        {/* Quick Balance Mini Card (High Density) */}
        <div className="mt-4 p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/70 dark:border-slate-700/60">
          <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Available Balance
          </div>
          <div className={`text-lg font-extrabold font-display mt-0.5 tracking-tight ${availableBalance >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>
            {formatCurrency(availableBalance, settings.currency)}
          </div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 flex justify-between pt-1 border-t border-slate-200/50 dark:border-slate-700/40">
            <span>Month Spent:</span>
            <span className="font-semibold text-slate-700 dark:text-slate-200">{formatCurrency(totalSpending, settings.currency)}</span>
          </div>
        </div>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 px-3 py-3 space-y-1 overflow-y-auto" aria-label="Main Navigation">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          const isAddBtn = item.id === 'add';

          if (isAddBtn) {
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleTabClick('add')}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl font-semibold text-xs transition-all duration-150 my-2 ${
                  isActive
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500/20 border border-emerald-500/20'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <Icon className="w-4 h-4" />
                  <span>+ Quick Add Expense</span>
                </div>
                <span className="text-[9px] uppercase font-extrabold px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-800 dark:text-emerald-200">
                  Fast
                </span>
              </button>
            );
          }

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleTabClick(item.id)}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs transition-all text-left ${
                isActive
                  ? 'bg-slate-900 text-white dark:bg-slate-800 dark:text-white shadow-xs font-bold'
                  : 'text-slate-600 dark:text-slate-400 font-medium hover:bg-slate-100 dark:hover:bg-slate-800/60 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <Icon className={`w-4 h-4 ${isActive ? 'text-emerald-400' : 'text-slate-400 dark:text-slate-500'}`} />
                <span>{item.label}</span>
              </div>
              {isActive && (
                <div className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
              )}
            </button>
          );
        })}
      </nav>

      {/* Footer Utility */}
      <div className="p-4 border-t border-slate-100 dark:border-slate-800/60 space-y-2">
        {canInstall && (
          <button
            type="button"
            onClick={triggerInstallPrompt}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 transition-colors"
          >
            <Download className="w-3.5 h-3.5 text-emerald-500" />
            <span>Install App (PWA)</span>
          </button>
        )}

        <div className="flex items-center justify-between px-2 pt-1 text-[11px] text-slate-500 dark:text-slate-400">
          <span className="flex items-center gap-1.5">
            {isOnline ? (
              <span className="inline-block w-2 h-2 rounded-full bg-emerald-500" />
            ) : (
              <WifiOff className="w-3 h-3 text-amber-500" />
            )}
            <span>{isOnline ? 'Offline Ready' : 'Offline Mode'}</span>
          </span>
          <span className="font-mono">v1.2.0</span>
        </div>
      </div>
    </aside>
  );
};
