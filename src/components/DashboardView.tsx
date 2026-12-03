import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import {
  TrendingUp,
  TrendingDown,
  Wallet,
  PiggyBank,
  ArrowRight,
  Plus,
  AlertTriangle,
  CheckCircle2,
  Edit2,
  Calendar,
  Sparkles,
  PieChart,
} from 'lucide-react';
import { CategoryIcon } from './CategoryIcon';
import { formatCurrency, getGreeting, formatExpenseDate, formatMonthDisplay } from '../lib/formatters';
import { CATEGORIES } from '../lib/constants';
import { motion } from 'motion/react';

export const DashboardView: React.FC = () => {
  const {
    selectedMonth,
    currentMonthExpenses,
    availableBalance,
    totalIncome,
    totalSpending,
    savingsAmount,
    savingsRate,
    budgetTotal,
    budgetUsedPercent,
    settings,
    setActiveTab,
    setEditingExpense,
    updateIncome,
    categorySpending,
  } = useApp();

  const [isEditingIncome, setIsEditingIncome] = useState(false);
  const [tempIncome, setTempIncome] = useState(totalIncome.toString());

  const greeting = getGreeting();
  const recentExpenses = currentMonthExpenses.slice(0, 6);

  const handleSaveIncome = async (e: React.FormEvent) => {
    e.preventDefault();
    const val = parseFloat(tempIncome);
    if (!isNaN(val) && val >= 0) {
      await updateIncome(val);
      setIsEditingIncome(false);
    }
  };

  // Top spending category
  const topCategoryEntry = Object.entries(categorySpending).reduce<{ category: string; amount: number }>(
    (max, [cat, amt]) => (amt > max.amount ? { category: cat, amount: amt } : max),
    { category: 'none', amount: 0 }
  );

  return (
    <div className="space-y-4 pb-10">
      {/* Top Greeting & Month Context */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h2 className="text-xl sm:text-2xl font-extrabold font-display text-slate-900 dark:text-white tracking-tight flex items-center gap-2">
            <span>{greeting.text}</span>
            <span className="text-xl">{greeting.icon}</span>
          </h2>
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mt-0.5">
            Financial snapshot for <span className="font-semibold text-slate-700 dark:text-slate-200">{formatMonthDisplay(selectedMonth)}</span>.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setEditingExpense(null);
            setActiveTab('add');
          }}
          className="self-start sm:self-auto inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-xs active:scale-95 transition-all"
        >
          <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
          <span>+ Add Expense</span>
        </button>
      </div>

      {/* Main Balance Card (High Density Banner) */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-slate-900 via-slate-800 to-emerald-950 dark:from-slate-900 dark:via-slate-800 dark:to-slate-950 p-5 sm:p-6 text-white shadow-md border border-slate-700/50">
        {/* Subtle background glow */}
        <div className="absolute -top-24 -right-24 w-56 h-56 bg-emerald-500/20 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-20 -left-20 w-48 h-48 bg-teal-500/15 rounded-full blur-2xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-emerald-400">
              <Wallet className="w-3.5 h-3.5" />
              <span>Available Balance</span>
            </div>
            <div className="text-2xl sm:text-3xl lg:text-4xl font-extrabold font-display tracking-tight mt-1">
              {formatCurrency(availableBalance, settings.currency)}
            </div>
            <p className="text-xs text-slate-300 mt-1 font-medium">
              {availableBalance >= 0 ? '✨ Healthy financial surplus this month' : '⚠️ Spending exceeds monthly income'}
            </p>
          </div>

          {/* Quick Savings Metric Chip */}
          <div className="bg-white/10 dark:bg-white/5 backdrop-blur-md rounded-xl p-3 border border-white/10 flex items-center gap-3 min-w-[180px]">
            <div className="w-10 h-10 rounded-lg bg-emerald-500/20 flex items-center justify-center text-emerald-400 shrink-0">
              <PiggyBank className="w-5 h-5" />
            </div>
            <div>
              <div className="text-[10px] uppercase font-bold text-slate-300">Savings Rate</div>
              <div className="text-lg font-extrabold font-display text-white mt-0.5">
                {savingsRate}%
              </div>
              <div className="text-[10px] text-emerald-400 font-medium">
                {formatCurrency(savingsAmount, settings.currency)} saved
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Income & Spending Double Card Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        {/* Income Card */}
        <div className="dense-card rounded-2xl p-4 sm:p-5 relative group">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
              <div className="w-6 h-6 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 flex items-center justify-center">
                <TrendingUp className="w-3.5 h-3.5" />
              </div>
              <span>Income</span>
            </div>
            <button
              type="button"
              onClick={() => {
                setTempIncome(totalIncome.toString());
                setIsEditingIncome(!isEditingIncome);
              }}
              className="text-[11px] font-semibold text-slate-400 hover:text-emerald-600 dark:hover:text-emerald-400 flex items-center gap-1 p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              title="Edit Monthly Income"
            >
              <Edit2 className="w-3 h-3" />
              <span>Edit</span>
            </button>
          </div>

          {isEditingIncome ? (
            <form onSubmit={handleSaveIncome} className="mt-2.5 flex items-center gap-2">
              <div className="relative flex-1">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400">
                  {settings.currency}
                </span>
                <input
                  type="number"
                  step="any"
                  value={tempIncome}
                  onChange={(e) => setTempIncome(e.target.value)}
                  className="w-full pl-10 pr-3 py-1 rounded-lg border border-emerald-500 bg-emerald-50/30 dark:bg-emerald-950/20 text-slate-900 dark:text-white text-sm font-bold focus:outline-hidden"
                  autoFocus
                />
              </div>
              <button
                type="submit"
                className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold"
              >
                Save
              </button>
              <button
                type="button"
                onClick={() => setIsEditingIncome(false)}
                className="px-2 py-1 text-xs text-slate-400 hover:text-slate-600"
              >
                Cancel
              </button>
            </form>
          ) : (
            <div className="mt-2">
              <div className="text-xl sm:text-2xl font-extrabold font-display text-slate-900 dark:text-white tracking-tight">
                {formatCurrency(totalIncome, settings.currency)}
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 flex items-center gap-1">
                <span>Monthly baseline</span>
              </div>
            </div>
          )}
        </div>

        {/* Spending Card */}
        <div className="dense-card rounded-2xl p-4 sm:p-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-rose-600 dark:text-rose-400">
              <div className="w-6 h-6 rounded-lg bg-rose-50 dark:bg-rose-950/60 flex items-center justify-center">
                <TrendingDown className="w-3.5 h-3.5" />
              </div>
              <span>Spending</span>
            </div>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
              {currentMonthExpenses.length} record{currentMonthExpenses.length === 1 ? '' : 's'}
            </span>
          </div>

          <div className="mt-2">
            <div className="text-xl sm:text-2xl font-extrabold font-display text-slate-900 dark:text-white tracking-tight">
              {formatCurrency(totalSpending, settings.currency)}
            </div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 flex items-center gap-1">
              <span>{budgetUsedPercent}% of monthly budget</span>
            </div>
          </div>
        </div>
      </div>

      {/* Monthly Budget Progress Section */}
      <div className="dense-card rounded-2xl p-4 sm:p-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2.5">
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Monthly Budget
              </h3>
              {budgetUsedPercent >= 100 ? (
                <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md text-[10px] font-bold bg-rose-100 dark:bg-rose-900/60 text-rose-700 dark:text-rose-300">
                  <AlertTriangle className="w-2.5 h-2.5" /> Exceeded ({budgetUsedPercent}%)
                </span>
              ) : budgetUsedPercent >= 80 ? (
                <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md text-[10px] font-bold bg-amber-100 dark:bg-amber-900/60 text-amber-700 dark:text-amber-300">
                  <AlertTriangle className="w-2.5 h-2.5" /> Caution ({budgetUsedPercent}%)
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md text-[10px] font-bold bg-emerald-100 dark:bg-emerald-900/60 text-emerald-700 dark:text-emerald-300">
                  <CheckCircle2 className="w-2.5 h-2.5" /> On Track ({budgetUsedPercent}%)
                </span>
              )}
            </div>
            <div className="text-lg sm:text-xl font-extrabold font-display text-slate-900 dark:text-white mt-1">
              {formatCurrency(totalSpending, settings.currency)}{' '}
              <span className="text-slate-400 dark:text-slate-500 font-normal text-sm sm:text-base">
                / {formatCurrency(budgetTotal, settings.currency)}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setActiveTab('budget')}
            className="self-start sm:self-auto text-xs font-bold text-emerald-600 dark:text-emerald-400 hover:underline flex items-center gap-1"
          >
            <span>Manage Budgets</span>
            <ArrowRight className="w-3 h-3" />
          </button>
        </div>

        {/* Dynamic Progress Bar */}
        <div className="w-full bg-slate-100 dark:bg-slate-800 rounded-full h-2.5 overflow-hidden p-0.5">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${Math.min(100, budgetUsedPercent)}%` }}
            transition={{ duration: 0.6, ease: 'easeOut' }}
            className={`h-full rounded-full ${
              budgetUsedPercent >= 100
                ? 'bg-rose-500'
                : budgetUsedPercent >= 80
                ? 'bg-amber-500'
                : 'bg-gradient-to-r from-emerald-500 to-teal-500'
            }`}
          />
        </div>

        {/* Budget Status Message */}
        <div className="mt-2.5 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
          <span>
            {budgetTotal - totalSpending >= 0
              ? `${formatCurrency(budgetTotal - totalSpending, settings.currency)} remaining`
              : `${formatCurrency(Math.abs(budgetTotal - totalSpending), settings.currency)} over limit`}
          </span>
          <span className="font-semibold">{budgetUsedPercent}% used</span>
        </div>
      </div>

      {/* Recent Expenses List (High Density) */}
      <div className="dense-card rounded-2xl p-4 sm:p-5">
        <div className="flex items-center justify-between mb-3">
          <div>
            <h3 className="text-base font-bold font-display text-slate-900 dark:text-white tracking-tight">
              Recent Expenses
            </h3>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              Latest transactions recorded for {formatMonthDisplay(selectedMonth)}
            </p>
          </div>

          {currentMonthExpenses.length > 0 && (
            <button
              type="button"
              onClick={() => setActiveTab('expenses')}
              className="inline-flex items-center gap-1 text-xs font-bold text-emerald-600 dark:text-emerald-400 hover:text-emerald-700 dark:hover:text-emerald-300 transition-colors"
            >
              <span>View All ({currentMonthExpenses.length})</span>
              <ArrowRight className="w-3 h-3" />
            </button>
          )}
        </div>

        {recentExpenses.length === 0 ? (
          /* Empty State as requested in Section 18 */
          <div className="py-8 flex flex-col items-center justify-center text-center px-4">
            <div className="w-12 h-12 rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mb-2">
              <PiggyBank className="w-6 h-6" />
            </div>
            <h4 className="text-sm font-bold text-slate-900 dark:text-white">
              No expenses yet
            </h4>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 max-w-xs">
              Start tracking your spending today.
            </p>
            <button
              type="button"
              onClick={() => {
                setEditingExpense(null);
                setActiveTab('add');
              }}
              className="mt-3 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-xs active:scale-95 transition-all"
            >
              <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
              <span>+ Add Expense</span>
            </button>
          </div>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800/70">
            {recentExpenses.map((expense) => {
              const cat = CATEGORIES[expense.category] || CATEGORIES.other;
              return (
                <div
                  key={expense.id}
                  onClick={() => {
                    setEditingExpense(expense);
                    setActiveTab('add');
                  }}
                  className="py-2.5 flex items-center justify-between gap-3 hover:bg-slate-50 dark:hover:bg-slate-800/40 rounded-xl px-2 -mx-2 transition-colors cursor-pointer group"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <CategoryIcon category={expense.category} size="md" />
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-slate-900 dark:text-white truncate group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">
                        {expense.note || cat.label}
                      </p>
                      <div className="flex items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                        <span className="font-medium">{cat.label}</span>
                        <span>·</span>
                        <span>{formatExpenseDate(expense.date)}</span>
                        {expense.recurringId && (
                          <span className="text-[9px] px-1.5 py-0.2 rounded bg-purple-100 dark:bg-purple-900/50 text-purple-700 dark:text-purple-300 font-bold uppercase">
                            Recurring
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <div className="text-xs sm:text-sm font-extrabold font-display text-slate-900 dark:text-white">
                      -{formatCurrency(expense.amount, settings.currency)}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
