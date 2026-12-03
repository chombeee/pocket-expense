import React from 'react';
import { useApp } from '../context/AppContext';
import { ActiveTab } from '../types';
import {
  LayoutDashboard,
  Plus,
  BarChart3,
  PieChart,
  Settings,
  Receipt,
} from 'lucide-react';
import { motion } from 'motion/react';

export const BottomNav: React.FC = () => {
  const { activeTab, setActiveTab, setEditingExpense } = useApp();

  const handleAddClick = () => {
    setEditingExpense(null);
    setActiveTab('add');
  };

  const navTabs: Array<{ id: ActiveTab; label: string; icon: React.FC<any> }> = [
    { id: 'home', label: 'Home', icon: LayoutDashboard },
    { id: 'expenses', label: 'Expenses', icon: Receipt },
    // Center is the prominent Add button
    { id: 'budget', label: 'Budget', icon: PieChart },
    { id: 'reports', label: 'Reports', icon: BarChart3 },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  return (
    <div className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 dark:bg-slate-900/95 backdrop-blur-lg border-t border-slate-200/90 dark:border-slate-800/90 pb-safe transition-colors">
      <div className="flex items-center justify-around px-2 py-1 h-14 max-w-lg mx-auto relative">
        {/* Left items */}
        <button
          type="button"
          onClick={() => setActiveTab('home')}
          className={`flex flex-col items-center justify-center w-12 py-1 rounded-xl transition-all relative ${
            activeTab === 'home'
              ? 'text-emerald-600 dark:text-emerald-400 font-bold'
              : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
          }`}
        >
          <LayoutDashboard className="w-4 h-4 mb-0.5" />
          <span className="text-[9px] font-medium">Home</span>
          {activeTab === 'home' && (
            <motion.div
              layoutId="mobileNavIndicator"
              className="absolute -top-1 w-5 h-0.5 bg-emerald-500 rounded-full"
            />
          )}
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('expenses')}
          className={`flex flex-col items-center justify-center w-12 py-1 rounded-xl transition-all relative ${
            activeTab === 'expenses'
              ? 'text-emerald-600 dark:text-emerald-400 font-bold'
              : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
          }`}
        >
          <Receipt className="w-4 h-4 mb-0.5" />
          <span className="text-[9px] font-medium">Expenses</span>
          {activeTab === 'expenses' && (
            <motion.div
              layoutId="mobileNavIndicator"
              className="absolute -top-1 w-5 h-0.5 bg-emerald-500 rounded-full"
            />
          )}
        </button>

        {/* Prominent Center Add Button */}
        <div className="flex flex-col items-center justify-center -mt-5">
          <button
            type="button"
            onClick={handleAddClick}
            className={`w-11 h-11 rounded-full flex items-center justify-center shadow-md transition-transform active:scale-95 ${
              activeTab === 'add'
                ? 'bg-emerald-700 text-white ring-3 ring-emerald-500/30'
                : 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-emerald-600/30'
            }`}
            aria-label="Add Expense"
          >
            <Plus className="w-6 h-6 stroke-[2.5]" />
          </button>
          <span className={`text-[9px] mt-0.5 font-bold ${activeTab === 'add' ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-500 dark:text-slate-400'}`}>
            Add
          </span>
        </div>

        {/* Right items */}
        <button
          type="button"
          onClick={() => setActiveTab('budget')}
          className={`flex flex-col items-center justify-center w-12 py-1 rounded-xl transition-all relative ${
            activeTab === 'budget'
              ? 'text-emerald-600 dark:text-emerald-400 font-bold'
              : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
          }`}
        >
          <PieChart className="w-4 h-4 mb-0.5" />
          <span className="text-[9px] font-medium">Budget</span>
          {activeTab === 'budget' && (
            <motion.div
              layoutId="mobileNavIndicator"
              className="absolute -top-1 w-5 h-0.5 bg-emerald-500 rounded-full"
            />
          )}
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('reports')}
          className={`flex flex-col items-center justify-center w-12 py-1 rounded-xl transition-all relative ${
            activeTab === 'reports'
              ? 'text-emerald-600 dark:text-emerald-400 font-bold'
              : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
          }`}
        >
          <BarChart3 className="w-4 h-4 mb-0.5" />
          <span className="text-[9px] font-medium">Reports</span>
          {activeTab === 'reports' && (
            <motion.div
              layoutId="mobileNavIndicator"
              className="absolute -top-1 w-5 h-0.5 bg-emerald-500 rounded-full"
            />
          )}
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('settings')}
          className={`flex flex-col items-center justify-center w-12 py-1 rounded-xl transition-all relative ${
            activeTab === 'settings'
              ? 'text-emerald-600 dark:text-emerald-400 font-bold'
              : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
          }`}
        >
          <Settings className="w-4 h-4 mb-0.5" />
          <span className="text-[9px] font-medium">Settings</span>
          {activeTab === 'settings' && (
            <motion.div
              layoutId="mobileNavIndicator"
              className="absolute -top-1 w-5 h-0.5 bg-emerald-500 rounded-full"
            />
          )}
        </button>
      </div>
    </div>
  );
};
