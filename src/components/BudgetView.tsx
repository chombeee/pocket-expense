import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { CategoryId } from '../types';
import { CATEGORY_LIST, CATEGORIES } from '../lib/constants';
import { CategoryIcon } from './CategoryIcon';
import { formatCurrency, formatMonthDisplay } from '../lib/formatters';
import {
  PieChart,
  AlertTriangle,
  CheckCircle2,
  Edit2,
  TrendingUp,
  ShieldAlert,
  Sparkles,
  Save,
  Plus,
} from 'lucide-react';
import { motion } from 'motion/react';

export const BudgetView: React.FC = () => {
  const {
    currentBudget,
    updateCurrentBudget,
    selectedMonth,
    categorySpending,
    totalSpending,
    settings,
    totalIncome,
  } = useApp();

  const [isEditingOverall, setIsEditingOverall] = useState<boolean>(false);
  const [tempTotalBudget, setTempTotalBudget] = useState<string>(currentBudget.totalBudget.toString());
  const [editingCategory, setEditingCategory] = useState<CategoryId | null>(null);
  const [tempCatAmount, setTempCatAmount] = useState<string>('');

  const handleSaveOverallBudget = async (e: React.FormEvent) => {
    e.preventDefault();
    const val = parseFloat(tempTotalBudget);
    if (!isNaN(val) && val >= 0) {
      await updateCurrentBudget({ totalBudget: val });
      setIsEditingOverall(false);
    }
  };

  const handleOpenCatEdit = (catId: CategoryId) => {
    const currentVal = currentBudget.categoryBudgets?.[catId] ?? 0;
    setTempCatAmount(currentVal > 0 ? currentVal.toString() : '');
    setEditingCategory(catId);
  };

  const handleSaveCatBudget = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCategory) return;
    const val = parseFloat(tempCatAmount) || 0;

    const newCategoryBudgets = {
      ...currentBudget.categoryBudgets,
      [editingCategory]: val,
    };

    await updateCurrentBudget({ categoryBudgets: newCategoryBudgets });
    setEditingCategory(null);
  };

  // Overall budget metrics
  const overallBudget = currentBudget.totalBudget || totalIncome;
  const overallUsedPercent = overallBudget > 0 ? (totalSpending / overallBudget) * 100 : 0;
  const overallRemaining = overallBudget - totalSpending;

  return (
    <div className="space-y-6 pb-16">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h2 className="text-2xl sm:text-3xl font-extrabold font-display text-slate-900 dark:text-white tracking-tight">
            Monthly Budget
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            Set and track spending limits for <span className="font-semibold text-slate-700 dark:text-slate-200">{formatMonthDisplay(selectedMonth)}</span>
          </p>
        </div>
      </div>

      {/* Overall Monthly Budget Hero Card */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 border border-slate-200/80 dark:border-slate-800 shadow-xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-100 dark:border-slate-800">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                Total Monthly Limit
              </span>
              {overallUsedPercent >= 100 ? (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-rose-100 dark:bg-rose-900/60 text-rose-700 dark:text-rose-300">
                  <AlertTriangle className="w-3.5 h-3.5" /> Exceeded ({overallUsedPercent.toFixed(1)}%)
                </span>
              ) : overallUsedPercent >= 80 ? (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-100 dark:bg-amber-900/60 text-amber-700 dark:text-amber-300">
                  <AlertTriangle className="w-3.5 h-3.5" /> Approaching Limit ({overallUsedPercent.toFixed(1)}%)
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-100 dark:bg-emerald-900/60 text-emerald-700 dark:text-emerald-300">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Within Target ({overallUsedPercent.toFixed(1)}%)
                </span>
              )}
            </div>

            {isEditingOverall ? (
              <form onSubmit={handleSaveOverallBudget} className="mt-3 flex items-center gap-2">
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400">
                    {settings.currency}
                  </span>
                  <input
                    type="number"
                    step="any"
                    value={tempTotalBudget}
                    onChange={(e) => setTempTotalBudget(e.target.value)}
                    className="pl-10 pr-3 py-1.5 rounded-xl border border-emerald-500 bg-emerald-50/20 dark:bg-emerald-950/20 text-slate-900 dark:text-white text-base font-bold focus:outline-hidden"
                    autoFocus
                  />
                </div>
                <button
                  type="submit"
                  className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold"
                >
                  Save
                </button>
                <button
                  type="button"
                  onClick={() => setIsEditingOverall(false)}
                  className="px-2 py-1.5 text-xs text-slate-400 hover:text-slate-600"
                >
                  Cancel
                </button>
              </form>
            ) : (
              <div className="text-3xl sm:text-4xl font-extrabold font-display text-slate-900 dark:text-white mt-1">
                {formatCurrency(overallBudget, settings.currency)}
              </div>
            )}
          </div>

          {!isEditingOverall && (
            <button
              type="button"
              onClick={() => {
                setTempTotalBudget(overallBudget.toString());
                setIsEditingOverall(true);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/50 hover:bg-emerald-100 transition-colors"
            >
              <Edit2 className="w-3.5 h-3.5" />
              <span>Change Total Budget</span>
            </button>
          )}
        </div>

        {/* Breakdown Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 my-6">
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">Total Spent</span>
            <div className="text-xl font-extrabold font-display text-slate-900 dark:text-white mt-0.5">
              {formatCurrency(totalSpending, settings.currency)}
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">Remaining Budget</span>
            <div className={`text-xl font-extrabold font-display mt-0.5 ${overallRemaining >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>
              {formatCurrency(overallRemaining, settings.currency)}
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">Budget Usage</span>
            <div className="text-xl font-extrabold font-display text-slate-900 dark:text-white mt-0.5">
              {overallUsedPercent.toFixed(1)}%
            </div>
          </div>
        </div>

        {/* Main Progress Bar */}
        <div className="w-full bg-slate-100 dark:bg-slate-800 rounded-full h-4 overflow-hidden p-0.5">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${Math.min(100, overallUsedPercent)}%` }}
            transition={{ duration: 0.6 }}
            className={`h-full rounded-full ${
              overallUsedPercent >= 100
                ? 'bg-rose-500'
                : overallUsedPercent >= 80
                ? 'bg-amber-500'
                : 'bg-emerald-500'
            }`}
          />
        </div>
      </div>

      {/* Category Budgets Grid */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 border border-slate-200/80 dark:border-slate-800 shadow-xs space-y-4">
        <div>
          <h3 className="text-lg font-bold font-display text-slate-900 dark:text-white tracking-tight">
            Category Budgets
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Click on any category to set or edit its target monthly budget.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
          {CATEGORY_LIST.map((cat) => {
            const budgetVal = currentBudget.categoryBudgets?.[cat.id] ?? 0;
            const spentVal = categorySpending[cat.id] ?? 0;
            const remainingVal = budgetVal - spentVal;
            const percentUsed = budgetVal > 0 ? (spentVal / budgetVal) * 100 : 0;
            const isOver = budgetVal > 0 && spentVal > budgetVal;
            const isNear = budgetVal > 0 && percentUsed >= 80 && percentUsed < 100;
            const isEditing = editingCategory === cat.id;

            return (
              <div
                key={cat.id}
                className={`p-5 rounded-2xl border transition-all duration-150 relative ${
                  isOver
                    ? 'border-rose-300 dark:border-rose-900/60 bg-rose-50/20 dark:bg-rose-950/20'
                    : isNear
                    ? 'border-amber-300 dark:border-amber-900/60 bg-amber-50/20 dark:bg-amber-950/20'
                    : 'border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900/80 hover:border-slate-300'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <CategoryIcon category={cat.id} size="md" />
                    <div>
                      <h4 className="text-sm font-bold text-slate-900 dark:text-white leading-tight">
                        {cat.label}
                      </h4>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                        Spent: <span className="font-semibold text-slate-800 dark:text-slate-200">{formatCurrency(spentVal, settings.currency)}</span>
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleOpenCatEdit(cat.id)}
                    className="p-1.5 text-slate-400 hover:text-emerald-600 dark:hover:text-emerald-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors"
                    title="Edit category budget"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                {isEditing ? (
                  <form onSubmit={handleSaveCatBudget} className="mt-3 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center gap-2">
                    <div className="relative flex-1">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400">
                        {settings.currency}
                      </span>
                      <input
                        type="number"
                        step="any"
                        placeholder="Budget amount"
                        value={tempCatAmount}
                        onChange={(e) => setTempCatAmount(e.target.value)}
                        className="w-full pl-10 pr-2 py-1 rounded-xl border border-emerald-500 bg-emerald-50/20 dark:bg-emerald-950/20 text-xs font-bold text-slate-900 dark:text-white focus:outline-hidden"
                        autoFocus
                      />
                    </div>
                    <button
                      type="submit"
                      className="px-3 py-1 rounded-xl bg-emerald-600 text-white text-xs font-bold"
                    >
                      Save
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingCategory(null)}
                      className="px-2 py-1 text-xs text-slate-400 hover:text-slate-600"
                    >
                      Cancel
                    </button>
                  </form>
                ) : (
                  <div className="mt-4 space-y-2">
                    <div className="flex items-center justify-between text-xs font-semibold">
                      <span className="text-slate-500 dark:text-slate-400">
                        Budget: {budgetVal > 0 ? formatCurrency(budgetVal, settings.currency) : 'Not set'}
                      </span>
                      {budgetVal > 0 ? (
                        <span className={isOver ? 'text-rose-600 dark:text-rose-400 font-bold' : isNear ? 'text-amber-600 dark:text-amber-400 font-bold' : 'text-slate-600 dark:text-slate-300'}>
                          {isOver ? `Over by ${formatCurrency(Math.abs(remainingVal), settings.currency)}` : `${formatCurrency(remainingVal, settings.currency)} left`}
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => handleOpenCatEdit(cat.id)}
                          className="text-emerald-600 dark:text-emerald-400 font-bold hover:underline"
                        >
                          + Set Limit
                        </button>
                      )}
                    </div>

                    {budgetVal > 0 && (
                      <div className="w-full bg-slate-100 dark:bg-slate-800 rounded-full h-2 overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-300 ${
                            isOver ? 'bg-rose-500' : isNear ? 'bg-amber-500' : 'bg-emerald-500'
                          }`}
                          style={{ width: `${Math.min(100, percentUsed)}%` }}
                        />
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
