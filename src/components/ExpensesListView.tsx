import React, { useState, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { CategoryId, Expense } from '../types';
import { CATEGORIES, CATEGORY_LIST } from '../lib/constants';
import { CategoryIcon } from './CategoryIcon';
import { formatCurrency, formatExpenseDate, formatMonthDisplay } from '../lib/formatters';
import {
  Search,
  Filter,
  Trash2,
  Edit3,
  Download,
  Plus,
  Calendar,
  AlertTriangle,
  ArrowUpDown,
  X,
} from 'lucide-react';

export const ExpensesListView: React.FC = () => {
  const {
    allExpenses,
    selectedMonth,
    settings,
    removeExpense,
    setEditingExpense,
    setActiveTab,
    exportCsvFile,
  } = useApp();

  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [filterMonthOnly, setFilterMonthOnly] = useState<boolean>(true);
  const [sortOrder, setSortOrder] = useState<'date_desc' | 'date_asc' | 'amount_desc' | 'amount_asc'>('date_desc');
  const [deleteConfirmExpense, setDeleteConfirmExpense] = useState<Expense | null>(null);

  // Filter & Search logic
  const filteredExpenses = useMemo(() => {
    let list = filterMonthOnly
      ? allExpenses.filter((e) => e.date.startsWith(selectedMonth))
      : [...allExpenses];

    if (selectedCategory !== 'all') {
      list = list.filter((e) => e.category === selectedCategory);
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      list = list.filter((e) => {
        const catLabel = (CATEGORIES[e.category]?.label || '').toLowerCase();
        const note = (e.note || '').toLowerCase();
        return catLabel.includes(q) || note.includes(q) || e.amount.toString().includes(q);
      });
    }

    // Sort
    list.sort((a, b) => {
      if (sortOrder === 'date_desc') {
        return new Date(b.date).getTime() - new Date(a.date).getTime() || new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      } else if (sortOrder === 'date_asc') {
        return new Date(a.date).getTime() - new Date(b.date).getTime() || new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
      } else if (sortOrder === 'amount_desc') {
        return b.amount - a.amount;
      } else {
        return a.amount - b.amount;
      }
    });

    return list;
  }, [allExpenses, filterMonthOnly, selectedMonth, selectedCategory, searchQuery, sortOrder]);

  const totalFilteredAmount = useMemo(() => {
    return filteredExpenses.reduce((sum, e) => sum + e.amount, 0);
  }, [filteredExpenses]);

  // Group by date
  const groupedExpenses = useMemo(() => {
    const groups: Record<string, Expense[]> = {};
    for (const exp of filteredExpenses) {
      if (!groups[exp.date]) {
        groups[exp.date] = [];
      }
      groups[exp.date].push(exp);
    }
    return groups;
  }, [filteredExpenses]);

  const handleEdit = (exp: Expense) => {
    setEditingExpense(exp);
    setActiveTab('add');
  };

  const handleConfirmDelete = async () => {
    if (deleteConfirmExpense) {
      await removeExpense(deleteConfirmExpense.id);
      setDeleteConfirmExpense(null);
    }
  };

  return (
    <div className="space-y-6 pb-16">
      {/* Top Header Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl sm:text-3xl font-extrabold font-display text-slate-900 dark:text-white tracking-tight">
            Expense Management
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            {filterMonthOnly ? `Showing records for ${formatMonthDisplay(selectedMonth)}` : 'Showing all historical records'}
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            onClick={exportCsvFile}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-2xl bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 text-xs font-bold hover:bg-slate-50 dark:hover:bg-slate-700 shadow-xs transition-colors"
          >
            <Download className="w-4 h-4 text-emerald-500" />
            <span>Export CSV</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setEditingExpense(null);
              setActiveTab('add');
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-md shadow-emerald-600/20 transition-all"
          >
            <Plus className="w-4 h-4 stroke-[3]" />
            <span>Add Expense</span>
          </button>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl p-4 sm:p-5 border border-slate-200/80 dark:border-slate-800 shadow-xs space-y-3">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {/* Search Input */}
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search expenses or notes..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-8 py-2.5 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs sm:text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-hidden focus:border-emerald-500"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Category Filter */}
          <div className="relative">
            <Filter className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              aria-label="Filter by category"
              className="w-full pl-10 pr-8 py-2.5 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs sm:text-sm font-medium text-slate-900 dark:text-white focus:outline-hidden focus:border-emerald-500 cursor-pointer appearance-none"
            >
              <option value="all">All Categories</option>
              {CATEGORY_LIST.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.label}
                </option>
              ))}
            </select>
          </div>

          {/* Sorting */}
          <div className="relative">
            <ArrowUpDown className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <select
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value as any)}
              aria-label="Sort expenses by"
              className="w-full pl-10 pr-8 py-2.5 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs sm:text-sm font-medium text-slate-900 dark:text-white focus:outline-hidden focus:border-emerald-500 cursor-pointer appearance-none"
            >
              <option value="date_desc">Date: Newest First</option>
              <option value="date_asc">Date: Oldest First</option>
              <option value="amount_desc">Amount: Highest First</option>
              <option value="amount_asc">Amount: Lowest First</option>
            </select>
          </div>
        </div>

        {/* Scope Toggle (Selected Month vs All Time) */}
        <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-800/80 text-xs">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setFilterMonthOnly(true)}
              className={`px-3 py-1.5 rounded-xl font-bold transition-colors ${
                filterMonthOnly
                  ? 'bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300'
                  : 'text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              {formatMonthDisplay(selectedMonth)}
            </button>
            <button
              type="button"
              onClick={() => setFilterMonthOnly(false)}
              className={`px-3 py-1.5 rounded-xl font-bold transition-colors ${
                !filterMonthOnly
                  ? 'bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300'
                  : 'text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              All Time
            </button>
          </div>

          <div className="font-semibold text-slate-700 dark:text-slate-300">
            Total: <span className="font-extrabold text-slate-900 dark:text-white">{formatCurrency(totalFilteredAmount, settings.currency)}</span> ({filteredExpenses.length})
          </div>
        </div>
      </div>

      {/* Expenses Feed */}
      {filteredExpenses.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-12 text-center border border-slate-200/80 dark:border-slate-800">
          <div className="w-16 h-16 rounded-3xl bg-slate-100 dark:bg-slate-800 text-slate-400 flex items-center justify-center mx-auto mb-3">
            <Search className="w-8 h-8" />
          </div>
          <h3 className="text-base font-bold text-slate-900 dark:text-white">
            No matching expenses found
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-sm mx-auto">
            Try adjusting your search query, selecting another category, or adding a new expense record.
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
        <div className="space-y-4">
          {(Object.entries(groupedExpenses) as [string, Expense[]][]).map(([groupDate, items]) => {
            const dayTotal = items.reduce((sum, e) => sum + e.amount, 0);

            return (
              <div
                key={groupDate}
                className="bg-white dark:bg-slate-900 rounded-3xl p-5 border border-slate-200/80 dark:border-slate-800 shadow-xs"
              >
                {/* Date Group Header */}
                <div className="flex items-center justify-between pb-3 mb-2 border-b border-slate-100 dark:border-slate-800/80">
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-emerald-500" />
                    <span className="text-xs font-extrabold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                      {formatExpenseDate(groupDate)}
                    </span>
                    <span className="text-xs text-slate-400">({groupDate})</span>
                  </div>
                  <div className="text-xs font-bold text-slate-500 dark:text-slate-400">
                    Day Total: <span className="font-extrabold text-slate-900 dark:text-white">{formatCurrency(dayTotal, settings.currency)}</span>
                  </div>
                </div>

                {/* Items in this date group */}
                <div className="divide-y divide-slate-100 dark:divide-slate-800/60">
                  {items.map((expense) => {
                    const cat = CATEGORIES[expense.category] || CATEGORIES.other;
                    return (
                      <div
                        key={expense.id}
                        className="py-3 flex items-center justify-between gap-3 hover:bg-slate-50 dark:hover:bg-slate-800/30 rounded-2xl px-2 -mx-2 transition-colors group"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <CategoryIcon category={expense.category} size="md" />
                          <div className="min-w-0">
                            <p className="text-sm font-bold text-slate-900 dark:text-white truncate">
                              {expense.note || cat.label}
                            </p>
                            <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                              <span className="font-medium">{cat.label}</span>
                              {expense.recurringId && (
                                <span className="text-[10px] px-1.5 py-0.2 rounded bg-purple-100 dark:bg-purple-900/50 text-purple-700 dark:text-purple-300 font-semibold">
                                  Recurring
                                </span>
                              )}
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-3 shrink-0">
                          <div className="text-right">
                            <div className="text-sm sm:text-base font-extrabold font-display text-slate-900 dark:text-white">
                              -{formatCurrency(expense.amount, settings.currency)}
                            </div>
                          </div>

                          {/* Quick Action Icons */}
                          <div className="flex items-center gap-1 opacity-80 group-hover:opacity-100 transition-opacity">
                            <button
                              type="button"
                              onClick={() => handleEdit(expense)}
                              className="p-1.5 rounded-lg text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 dark:hover:bg-slate-800 transition-colors"
                              title="Edit Expense"
                            >
                              <Edit3 className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeleteConfirmExpense(expense)}
                              className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-slate-800 transition-colors"
                              title="Delete Expense"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Delete Confirmation Modal (Section 7 Requirement) */}
      {deleteConfirmExpense && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 max-w-md w-full border border-slate-200 dark:border-slate-800 shadow-2xl space-y-4 animate-in fade-in zoom-in-95 duration-150">
            <div className="w-12 h-12 rounded-2xl bg-rose-100 dark:bg-rose-950/80 text-rose-600 dark:text-rose-400 flex items-center justify-center mx-auto">
              <AlertTriangle className="w-6 h-6" />
            </div>

            <div className="text-center">
              <h3 className="text-lg font-bold font-display text-slate-900 dark:text-white">
                Delete Expense?
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Are you sure you want to delete this {formatCurrency(deleteConfirmExpense.amount, settings.currency)} expense for &quot;{deleteConfirmExpense.note || CATEGORIES[deleteConfirmExpense.category]?.label}&quot;? This action cannot be undone.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-2">
              <button
                type="button"
                onClick={() => setDeleteConfirmExpense(null)}
                className="py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                className="py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold shadow-md shadow-rose-600/20 transition-all"
              >
                Delete Record
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
