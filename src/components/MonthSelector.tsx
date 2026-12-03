import React from 'react';
import { useApp } from '../context/AppContext';
import { ChevronLeft, ChevronRight, Calendar } from 'lucide-react';
import { formatMonthDisplay, getPreviousMonth, getNextMonth, getCurrentYearMonth } from '../lib/formatters';

interface MonthSelectorProps {
  compact?: boolean;
}

export const MonthSelector: React.FC<MonthSelectorProps> = ({ compact = false }) => {
  const { selectedMonth, setSelectedMonth } = useApp();
  const currentYM = getCurrentYearMonth();
  const isCurrentMonth = selectedMonth === currentYM;

  const handlePrev = () => {
    setSelectedMonth(getPreviousMonth(selectedMonth));
  };

  const handleNext = () => {
    setSelectedMonth(getNextMonth(selectedMonth));
  };

  const handleResetToCurrent = () => {
    setSelectedMonth(currentYM);
  };

  if (compact) {
    return (
      <div className="inline-flex items-center bg-slate-100 dark:bg-slate-800/90 rounded-lg p-0.5 border border-slate-200/90 dark:border-slate-700/80">
        <button
          type="button"
          onClick={handlePrev}
          className="p-1 rounded-md text-slate-600 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-700 hover:shadow-xs transition-all"
          aria-label="Previous month"
        >
          <ChevronLeft className="w-3.5 h-3.5" />
        </button>
        <span className="px-2.5 text-[11px] font-bold text-slate-800 dark:text-slate-100 whitespace-nowrap">
          {formatMonthDisplay(selectedMonth)}
        </span>
        <button
          type="button"
          onClick={handleNext}
          className="p-1 rounded-md text-slate-600 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-700 hover:shadow-xs transition-all"
          aria-label="Next month"
        >
          <ChevronRight className="w-3.5 h-3.5" />
        </button>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2">
      <div className="flex items-center bg-white dark:bg-slate-900 rounded-xl shadow-xs border border-slate-200/90 dark:border-slate-800/90 p-1">
        <button
          type="button"
          onClick={handlePrev}
          className="p-1.5 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 active:scale-95 transition-all"
          title="Previous Month"
          aria-label="Previous Month"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>

        <div className="flex items-center gap-1.5 px-2.5 py-0.5 text-xs font-bold text-slate-800 dark:text-slate-100 tracking-tight">
          <Calendar className="w-3.5 h-3.5 text-emerald-500" />
          <span className="min-w-[110px] text-center font-display">
            {formatMonthDisplay(selectedMonth)}
          </span>
        </div>

        <button
          type="button"
          onClick={handleNext}
          className="p-1.5 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 active:scale-95 transition-all"
          title="Next Month"
          aria-label="Next Month"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>

      {!isCurrentMonth && (
        <button
          type="button"
          onClick={handleResetToCurrent}
          className="px-2.5 py-1.5 text-[11px] font-bold rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 hover:bg-emerald-100 transition-colors"
        >
          This Month
        </button>
      )}
    </div>
  );
};
