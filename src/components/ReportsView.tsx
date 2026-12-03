import React, { useState, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { CategoryId } from '../types';
import { CATEGORY_LIST, CATEGORIES } from '../lib/constants';
import { CategoryIcon } from './CategoryIcon';
import { formatCurrency, formatMonthDisplay, getPreviousMonth } from '../lib/formatters';
import {
  BarChart3,
  PieChart as PieChartIcon,
  TrendingUp,
  TrendingDown,
  Calendar,
  Layers,
  PiggyBank,
  Sparkles,
  ArrowUpRight,
  Plus,
} from 'lucide-react';

export const ReportsView: React.FC = () => {
  const {
    allExpenses,
    currentMonthExpenses,
    selectedMonth,
    settings,
    totalIncome,
    totalSpending,
    availableBalance,
    savingsAmount,
    savingsRate,
    setActiveTab,
    setEditingExpense,
    categorySpending,
  } = useApp();

  const [activeChartTab, setActiveChartTab] = useState<'category' | 'daily' | 'monthly'>('category');
  const [hoveredDay, setHoveredDay] = useState<{ day: number; amount: number } | null>(null);
  const [hoveredCategory, setHoveredCategory] = useState<CategoryId | null>(null);

  // 1. Calculations for Selected Month
  const [yearStr, monthStr] = selectedMonth.split('-');
  const year = parseInt(yearStr, 10);
  const month = parseInt(monthStr, 10);
  const daysInCurrentMonth = new Date(year, month, 0).getDate();

  // Average daily spending (using passed days or all days)
  const today = new Date();
  const isSelectedCurrent = selectedMonth === `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}`;
  const daysElapsed = isSelectedCurrent ? Math.max(1, today.getDate()) : daysInCurrentMonth;
  const avgDailySpending = totalSpending / daysElapsed;

  // Highest spending category
  const sortedCategories = useMemo(() => {
    return Object.entries(categorySpending)
      .map(([id, amount]) => ({
        id: id as CategoryId,
        amount,
        percent: totalSpending > 0 ? (amount / totalSpending) * 100 : 0,
        meta: CATEGORIES[id as CategoryId] || CATEGORIES.other,
      }))
      .filter((c) => c.amount > 0)
      .sort((a, b) => b.amount - a.amount);
  }, [categorySpending, totalSpending]);

  const topCategory = sortedCategories[0];

  // 2. Daily Spending Array for Month (Days 1 to daysInMonth)
  const dailySpendingData = useMemo(() => {
    const data: Array<{ day: number; amount: number; count: number }> = [];
    const dailyMap: Record<number, { amount: number; count: number }> = {};

    for (const exp of currentMonthExpenses) {
      const expDay = parseInt(exp.date.split('-')[2], 10);
      if (!dailyMap[expDay]) dailyMap[expDay] = { amount: 0, count: 0 };
      dailyMap[expDay].amount += exp.amount;
      dailyMap[expDay].count += 1;
    }

    for (let d = 1; d <= daysInCurrentMonth; d++) {
      data.push({
        day: d,
        amount: dailyMap[d]?.amount || 0,
        count: dailyMap[d]?.count || 0,
      });
    }
    return data;
  }, [currentMonthExpenses, daysInCurrentMonth]);

  const maxDailyAmount = useMemo(() => {
    const max = Math.max(...dailySpendingData.map((d) => d.amount), 50);
    return max;
  }, [dailySpendingData]);

  // 3. 6-Month Historical Comparison
  const monthlyTrendData = useMemo(() => {
    const list: Array<{ monthKey: string; monthLabel: string; spending: number }> = [];
    let currentYM = selectedMonth;

    // Collect 6 months in reverse, then reverse back
    for (let i = 0; i < 6; i++) {
      const exps = allExpenses.filter((e) => e.date.startsWith(currentYM));
      const spent = exps.reduce((sum, e) => sum + e.amount, 0);
      const [y, m] = currentYM.split('-');
      const d = new Date(parseInt(y, 10), parseInt(m, 10) - 1, 1);
      const label = d.toLocaleDateString('en-US', { month: 'short' });

      list.unshift({
        monthKey: currentYM,
        monthLabel: label,
        spending: spent,
      });

      currentYM = getPreviousMonth(currentYM);
    }
    return list;
  }, [allExpenses, selectedMonth]);

  const maxMonthSpending = useMemo(() => {
    return Math.max(...monthlyTrendData.map((m) => m.spending), 100);
  }, [monthlyTrendData]);

  // SVG Doughnut Chart Math for Categories
  const doughnutSlices = useMemo(() => {
    let cumulativeAngle = 0;
    return sortedCategories.map((item) => {
      const angle = (item.amount / (totalSpending || 1)) * 360;
      const startAngle = cumulativeAngle;
      cumulativeAngle += angle;
      return {
        ...item,
        startAngle,
        angle,
        endAngle: cumulativeAngle,
      };
    });
  }, [sortedCategories, totalSpending]);

  const hasData = currentMonthExpenses.length > 0;

  return (
    <div className="space-y-6 pb-16">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h2 className="text-2xl sm:text-3xl font-extrabold font-display text-slate-900 dark:text-white tracking-tight">
            Analytics & Reports
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            Spending insights and trends for <span className="font-semibold text-slate-700 dark:text-slate-200">{formatMonthDisplay(selectedMonth)}</span>
          </p>
        </div>
      </div>

      {/* SAVINGS / FINANCIAL OVERVIEW CARD (Section 12 Requirement) */}
      <div className="bg-gradient-to-br from-emerald-600 via-teal-700 to-slate-900 rounded-3xl p-6 sm:p-8 text-white shadow-xl shadow-emerald-950/20 border border-emerald-500/30 relative overflow-hidden">
        <div className="relative z-10">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-emerald-200">
              <PiggyBank className="w-4 h-4" />
              <span>Financial Health & Savings</span>
            </div>
            <span className="px-2.5 py-1 rounded-full text-xs font-extrabold bg-white/20 backdrop-blur-xs text-white">
              {savingsRate}% Saved
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-6 mt-6 pt-4 border-t border-white/15">
            <div>
              <div className="text-xs text-emerald-100/80 font-medium">Monthly Income</div>
              <div className="text-lg sm:text-2xl font-extrabold font-display mt-0.5">
                {formatCurrency(totalIncome, settings.currency)}
              </div>
            </div>

            <div>
              <div className="text-xs text-emerald-100/80 font-medium">Expenses</div>
              <div className="text-lg sm:text-2xl font-extrabold font-display mt-0.5">
                {formatCurrency(totalSpending, settings.currency)}
              </div>
            </div>

            <div>
              <div className="text-xs text-emerald-100/80 font-medium">Remaining Balance</div>
              <div className="text-lg sm:text-2xl font-extrabold font-display mt-0.5">
                {formatCurrency(availableBalance, settings.currency)}
              </div>
            </div>

            <div>
              <div className="text-xs text-emerald-100/80 font-medium">Savings Rate</div>
              <div className="text-lg sm:text-2xl font-extrabold font-display text-emerald-300 mt-0.5">
                {savingsRate}%
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* KPI METRIC CARDS (Section 11 Requirement) */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
        {/* Total Spending */}
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-4 sm:p-5 border border-slate-200/80 dark:border-slate-800 shadow-xs">
          <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">Total Spending</div>
          <div className="text-lg sm:text-2xl font-extrabold font-display text-slate-900 dark:text-white mt-1">
            {formatCurrency(totalSpending, settings.currency)}
          </div>
        </div>

        {/* Avg Daily Spending */}
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-4 sm:p-5 border border-slate-200/80 dark:border-slate-800 shadow-xs">
          <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">Avg Daily Spend</div>
          <div className="text-lg sm:text-2xl font-extrabold font-display text-slate-900 dark:text-white mt-1">
            {formatCurrency(avgDailySpending, settings.currency)}
          </div>
        </div>

        {/* Top Category */}
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-4 sm:p-5 border border-slate-200/80 dark:border-slate-800 shadow-xs">
          <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">Top Category</div>
          <div className="text-base sm:text-xl font-extrabold font-display text-slate-900 dark:text-white mt-1 truncate">
            {topCategory ? topCategory.meta.label.split(' ')[0] : 'None'}
          </div>
          {topCategory && (
            <div className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400 mt-0.5">
              {topCategory.percent.toFixed(0)}% of total
            </div>
          )}
        </div>

        {/* Expense Count */}
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-4 sm:p-5 border border-slate-200/80 dark:border-slate-800 shadow-xs">
          <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">Transactions</div>
          <div className="text-lg sm:text-2xl font-extrabold font-display text-slate-900 dark:text-white mt-1">
            {currentMonthExpenses.length}
          </div>
          <div className="text-[11px] text-slate-400 mt-0.5">
            records logged
          </div>
        </div>
      </div>

      {/* Chart Switcher Navigation */}
      <div className="flex items-center gap-1.5 p-1.5 bg-slate-100 dark:bg-slate-800/80 rounded-2xl max-w-md">
        <button
          type="button"
          onClick={() => setActiveChartTab('category')}
          className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold transition-all ${
            activeChartTab === 'category'
              ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
              : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          By Category
        </button>

        <button
          type="button"
          onClick={() => setActiveChartTab('daily')}
          className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold transition-all ${
            activeChartTab === 'daily'
              ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
              : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          Daily Timeline
        </button>

        <button
          type="button"
          onClick={() => setActiveChartTab('monthly')}
          className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold transition-all ${
            activeChartTab === 'monthly'
              ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
              : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          6-Month Trend
        </button>
      </div>

      {/* Main Chart Container */}
      {!hasData ? (
        /* Empty State for Reports as requested in Section 18 */
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-12 text-center border border-slate-200/80 dark:border-slate-800">
          <div className="w-16 h-16 rounded-3xl bg-slate-100 dark:bg-slate-800 text-slate-400 flex items-center justify-center mx-auto mb-3">
            <BarChart3 className="w-8 h-8" />
          </div>
          <h3 className="text-base font-bold text-slate-900 dark:text-white">
            Not enough data yet
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-sm mx-auto">
            Add your expenses for {formatMonthDisplay(selectedMonth)} to unlock category breakdowns and spending trend analytics.
          </p>
          <button
            type="button"
            onClick={() => {
              setEditingExpense(null);
              setActiveTab('add');
            }}
            className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-md shadow-emerald-600/20"
          >
            <Plus className="w-4 h-4 stroke-[3]" />
            <span>+ Add Expense</span>
          </button>
        </div>
      ) : (
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 border border-slate-200/80 dark:border-slate-800 shadow-xs">
          {/* TAB 1: SPENDING BY CATEGORY */}
          {activeChartTab === 'category' && (
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-bold font-display text-slate-900 dark:text-white">
                  Spending by Category
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Visual distribution of your {formatCurrency(totalSpending, settings.currency)} expenses
                </p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                {/* SVG Visual Doughnut / Visual Bars */}
                <div className="lg:col-span-5 flex flex-col items-center justify-center">
                  <div className="relative w-48 h-48 sm:w-56 sm:h-56">
                    <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90">
                      {doughnutSlices.map((slice) => {
                        const radius = 38;
                        const circumference = 2 * Math.PI * radius;
                        const strokeDasharray = `${(slice.angle / 360) * circumference} ${circumference}`;
                        const strokeDashoffset = -((slice.startAngle / 360) * circumference);

                        return (
                          <circle
                            key={slice.id}
                            cx="50"
                            cy="50"
                            r={radius}
                            fill="transparent"
                            stroke={slice.meta.colorHex}
                            strokeWidth="14"
                            strokeDasharray={strokeDasharray}
                            strokeDashoffset={strokeDashoffset}
                            className="transition-all duration-300 hover:opacity-80 cursor-pointer"
                            onMouseEnter={() => setHoveredCategory(slice.id)}
                            onMouseLeave={() => setHoveredCategory(null)}
                          />
                        );
                      })}
                    </svg>

                    {/* Center Info in Doughnut */}
                    <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none">
                      <span className="text-[10px] uppercase font-bold text-slate-400">
                        {hoveredCategory ? CATEGORIES[hoveredCategory]?.label : 'Total'}
                      </span>
                      <span className="text-base sm:text-lg font-extrabold font-display text-slate-900 dark:text-white leading-tight">
                        {hoveredCategory
                          ? formatCurrency(categorySpending[hoveredCategory] || 0, settings.currency)
                          : formatCurrency(totalSpending, settings.currency)}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Categories Breakdown List with Progress Bars */}
                <div className="lg:col-span-7 space-y-3">
                  {sortedCategories.map((item) => (
                    <div
                      key={item.id}
                      className={`p-3 rounded-2xl transition-colors border ${
                        hoveredCategory === item.id
                          ? 'border-emerald-500/50 bg-emerald-50/30 dark:bg-emerald-950/20'
                          : 'border-slate-100 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/40'
                      }`}
                      onMouseEnter={() => setHoveredCategory(item.id)}
                      onMouseLeave={() => setHoveredCategory(null)}
                    >
                      <div className="flex items-center justify-between text-xs sm:text-sm">
                        <div className="flex items-center gap-2.5">
                          <CategoryIcon category={item.id} size="sm" />
                          <span className="font-bold text-slate-800 dark:text-slate-200">
                            {item.meta.label}
                          </span>
                        </div>
                        <div className="text-right">
                          <span className="font-extrabold text-slate-900 dark:text-white">
                            {formatCurrency(item.amount, settings.currency)}
                          </span>
                          <span className="text-xs text-slate-400 ml-1.5 font-semibold">
                            ({item.percent.toFixed(1)}%)
                          </span>
                        </div>
                      </div>

                      <div className="w-full bg-slate-100 dark:bg-slate-800 rounded-full h-2 mt-2 overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all duration-300"
                          style={{
                            width: `${item.percent}%`,
                            backgroundColor: item.meta.colorHex,
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: DAILY SPENDING TIMELINE */}
          {activeChartTab === 'daily' && (
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-bold font-display text-slate-900 dark:text-white">
                  Daily Spending Breakdown
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Daily spending activity across {formatMonthDisplay(selectedMonth)}
                </p>
              </div>

              {/* Tooltip display */}
              <div className="h-6 flex items-center justify-between text-xs">
                {hoveredDay ? (
                  <span className="font-semibold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60 px-2.5 py-0.5 rounded-lg border border-emerald-200 dark:border-emerald-900">
                    Day {hoveredDay.day}: {formatCurrency(hoveredDay.amount, settings.currency)}
                  </span>
                ) : (
                  <span className="text-slate-400">Hover over any bar to view day details</span>
                )}
                <span className="text-slate-400 font-mono">Max day: {formatCurrency(maxDailyAmount, settings.currency)}</span>
              </div>

              {/* Interactive SVG Barchart */}
              <div className="h-56 w-full flex items-end gap-1 sm:gap-1.5 pt-4 pb-2 border-b border-slate-200 dark:border-slate-800 overflow-x-auto">
                {dailySpendingData.map((d) => {
                  const heightPercent = maxDailyAmount > 0 ? (d.amount / maxDailyAmount) * 100 : 0;
                  const isCurrentDay = isSelectedCurrent && d.day === today.getDate();

                  return (
                    <div
                      key={d.day}
                      onMouseEnter={() => setHoveredDay(d)}
                      onMouseLeave={() => setHoveredDay(null)}
                      className="flex-1 min-w-[8px] flex flex-col items-center justify-end h-full group cursor-pointer"
                    >
                      <div
                        style={{ height: `${Math.max(4, heightPercent)}%` }}
                        className={`w-full rounded-t-md transition-all duration-200 ${
                          d.amount > 0
                            ? isCurrentDay
                              ? 'bg-emerald-500 group-hover:bg-emerald-400 shadow-xs ring-2 ring-emerald-400/40'
                              : 'bg-emerald-600/80 group-hover:bg-emerald-500'
                            : 'bg-slate-100 dark:bg-slate-800/80 group-hover:bg-slate-200'
                        }`}
                      />
                      <span className={`text-[9px] mt-2 font-mono ${isCurrentDay ? 'font-extrabold text-emerald-500' : 'text-slate-400'}`}>
                        {d.day % 5 === 0 || d.day === 1 || d.day === daysInCurrentMonth ? d.day : ''}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* TAB 3: 6-MONTH SPENDING COMPARISON */}
          {activeChartTab === 'monthly' && (
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-bold font-display text-slate-900 dark:text-white">
                  6-Month Spending Trend
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Comparison across the previous 6 months
                </p>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-6 gap-3 pt-4">
                {monthlyTrendData.map((m) => {
                  const heightPercent = maxMonthSpending > 0 ? (m.spending / maxMonthSpending) * 100 : 0;
                  const isSelected = m.monthKey === selectedMonth;

                  return (
                    <div
                      key={m.monthKey}
                      className={`p-4 rounded-2xl border flex flex-col items-center justify-between text-center transition-all ${
                        isSelected
                          ? 'border-emerald-500 bg-emerald-50/30 dark:bg-emerald-950/30 shadow-sm'
                          : 'border-slate-200/80 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/40'
                      }`}
                    >
                      <span className="text-xs font-bold text-slate-500 dark:text-slate-400">
                        {m.monthLabel}
                      </span>

                      <div className="w-10 h-32 flex items-end justify-center my-3 bg-slate-100 dark:bg-slate-800 rounded-xl p-1">
                        <div
                          style={{ height: `${Math.max(8, heightPercent)}%` }}
                          className={`w-full rounded-lg transition-all ${
                            isSelected
                              ? 'bg-emerald-500'
                              : 'bg-slate-400 dark:bg-slate-600'
                          }`}
                        />
                      </div>

                      <div className="text-xs font-extrabold text-slate-900 dark:text-white">
                        {formatCurrency(m.spending, settings.currency)}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
