import React, { useState, useEffect, useRef } from 'react';
import { useApp } from '../context/AppContext';
import { CategoryId, Expense } from '../types';
import { CATEGORY_LIST, CATEGORIES } from '../lib/constants';
import { CategoryIcon } from './CategoryIcon';
import { getTodayDateString, formatCurrency } from '../lib/formatters';
import {
  Calendar,
  FileText,
  Check,
  RotateCcw,
  ArrowLeft,
  Trash2,
  Sparkles,
  Plus,
} from 'lucide-react';
import confetti from 'canvas-confetti';

export const AddExpenseView: React.FC = () => {
  const {
    createExpense,
    modifyExpense,
    removeExpense,
    editingExpense,
    setEditingExpense,
    setActiveTab,
    settings,
    showToast,
  } = useApp();

  const [amountStr, setAmountStr] = useState<string>('');
  const [selectedCategory, setSelectedCategory] = useState<CategoryId>('food');
  const [date, setDate] = useState<string>(getTodayDateString());
  const [note, setNote] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [saveAndKeepAdding, setSaveAndKeepAdding] = useState<boolean>(false);

  const amountInputRef = useRef<HTMLInputElement>(null);

  // Populate if editing
  useEffect(() => {
    if (editingExpense) {
      setAmountStr(editingExpense.amount.toString());
      setSelectedCategory(editingExpense.category);
      setDate(editingExpense.date);
      setNote(editingExpense.note || '');
    } else {
      setAmountStr('');
      setSelectedCategory('food');
      setDate(getTodayDateString());
      setNote('');
    }

    // Auto-focus amount input
    setTimeout(() => {
      amountInputRef.current?.focus();
    }, 100);
  }, [editingExpense]);

  const handleQuickAddAmount = (extra: number) => {
    const current = parseFloat(amountStr) || 0;
    const next = (current + extra).toFixed(2);
    // Remove trailing .00 if integer
    setAmountStr(next.endsWith('.00') ? parseInt(next).toString() : next);
  };

  const handleQuickDate = (type: 'today' | 'yesterday') => {
    if (type === 'today') {
      setDate(getTodayDateString());
    } else {
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      const yStr = yesterday.toISOString().split('T')[0];
      setDate(yStr);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsedAmount = parseFloat(amountStr);

    if (isNaN(parsedAmount) || parsedAmount <= 0) {
      showToast('Invalid Amount', 'Please enter a valid expense amount greater than 0.', 'error');
      amountInputRef.current?.focus();
      return;
    }

    setIsSubmitting(true);
    try {
      if (editingExpense) {
        // Update
        const updated: Expense = {
          ...editingExpense,
          amount: parsedAmount,
          category: selectedCategory,
          date,
          note: note.trim(),
        };
        await modifyExpense(updated);
        setActiveTab('home');
      } else {
        // Create new
        await createExpense({
          amount: parsedAmount,
          category: selectedCategory,
          date,
          note: note.trim(),
        });

        // Trigger celebratory confetti effect
        try {
          confetti({
            particleCount: 40,
            spread: 60,
            origin: { y: 0.8 },
            colors: ['#10b981', '#34d399', '#f59e0b', '#3b82f6'],
          });
        } catch {
          // Ignore confetti errors
        }

        showToast(
          'Expense Saved',
          `${formatCurrency(parsedAmount, settings.currency)} added to ${CATEGORIES[selectedCategory].label}.`,
          'success'
        );

        if (saveAndKeepAdding) {
          // Clear for next expense
          setAmountStr('');
          setNote('');
          amountInputRef.current?.focus();
        } else {
          setActiveTab('home');
        }
      }
    } catch (err) {
      console.error('Error saving expense:', err);
      showToast('Error', 'Failed to save expense locally. Please try again.', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!editingExpense) return;
    if (window.confirm('Are you sure you want to delete this expense?')) {
      await removeExpense(editingExpense.id);
      setActiveTab('home');
    }
  };

  const isEditing = !!editingExpense;

  return (
    <div className="max-w-2xl mx-auto pb-16">
      {/* Top Header / Back */}
      <div className="flex items-center justify-between mb-6">
        <button
          type="button"
          onClick={() => {
            setEditingExpense(null);
            setActiveTab('home');
          }}
          className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Dashboard</span>
        </button>

        <h2 className="text-xl font-extrabold font-display text-slate-900 dark:text-white tracking-tight">
          {isEditing ? 'Edit Expense' : 'Add Expense'}
        </h2>

        {isEditing && (
          <button
            type="button"
            onClick={handleDelete}
            className="p-2 text-rose-500 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/50 rounded-xl transition-colors"
            title="Delete Expense"
          >
            <Trash2 className="w-5 h-5" />
          </button>
        )}
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* BIG AMOUNT INPUT FOCUS (Section 6 Requirement) */}
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 border border-slate-200/80 dark:border-slate-800 shadow-sm text-center">
          <label htmlFor="expense-amount-input" className="block text-xs font-bold uppercase tracking-widest text-slate-400 dark:text-slate-500 mb-2">
            Amount Spent
          </label>

          <div className="relative flex items-center justify-center max-w-md mx-auto">
            <span className="text-2xl sm:text-3xl font-extrabold font-display text-emerald-600 dark:text-emerald-400 mr-2 select-none">
              {settings.currency}
            </span>
            <input
              id="expense-amount-input"
              ref={amountInputRef}
              type="number"
              step="any"
              min="0.01"
              placeholder="0.00"
              value={amountStr}
              onChange={(e) => setAmountStr(e.target.value)}
              className="w-full text-center text-4xl sm:text-5xl font-extrabold font-display text-slate-900 dark:text-white bg-transparent border-b-2 border-slate-200 dark:border-slate-700 focus:border-emerald-500 focus:outline-hidden py-2 transition-colors placeholder:text-slate-300 dark:placeholder:text-slate-700"
              required
            />
          </div>

          {/* Quick Amount Buttons */}
          <div className="flex items-center justify-center flex-wrap gap-2 mt-4">
            {[5, 10, 20, 50, 100].map((val) => (
              <button
                key={val}
                type="button"
                onClick={() => handleQuickAddAmount(val)}
                className="px-3 py-1.5 rounded-xl text-xs font-bold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-emerald-50 hover:text-emerald-600 dark:hover:bg-emerald-950/60 dark:hover:text-emerald-400 border border-slate-200/60 dark:border-slate-700/60 active:scale-95 transition-all"
              >
                +{val}
              </button>
            ))}
            {amountStr && (
              <button
                type="button"
                onClick={() => setAmountStr('')}
                className="px-3 py-1.5 rounded-xl text-xs font-bold text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              >
                Clear
              </button>
            )}
          </div>
        </div>

        {/* CATEGORY SELECTOR (Colourful Selectable Icons) */}
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200/80 dark:border-slate-800 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <label className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
              Select Category
            </label>
            <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400">
              {CATEGORIES[selectedCategory]?.label}
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
            {CATEGORY_LIST.map((cat) => {
              const isSelected = selectedCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`flex flex-col items-center justify-center p-3.5 rounded-2xl border transition-all duration-150 relative ${
                    isSelected
                      ? 'border-emerald-500 bg-emerald-50/60 dark:bg-emerald-950/40 shadow-sm ring-2 ring-emerald-500/20'
                      : 'border-slate-200/80 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/40'
                  }`}
                >
                  <CategoryIcon category={cat.id} size="md" />
                  <span
                    className={`text-xs font-semibold mt-2 text-center truncate w-full ${
                      isSelected
                        ? 'text-emerald-700 dark:text-emerald-300 font-bold'
                        : 'text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    {cat.label.split(' ')[0]}
                  </span>
                  {isSelected && (
                    <div className="absolute top-2 right-2 w-2 h-2 rounded-full bg-emerald-500" />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* DATE & NOTE SECTION */}
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-4">
          {/* Date Picker */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label htmlFor="expense-date-input" className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5" />
                <span>Date</span>
              </label>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => handleQuickDate('today')}
                  className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors ${
                    date === getTodayDateString()
                      ? 'bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200'
                  }`}
                >
                  Today
                </button>
                <button
                  type="button"
                  onClick={() => handleQuickDate('yesterday')}
                  className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200 transition-colors"
                >
                  Yesterday
                </button>
              </div>
            </div>
            <input
              id="expense-date-input"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full px-4 py-3 rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-sm font-medium focus:border-emerald-500 focus:outline-hidden"
              required
            />
          </div>

          {/* Note / Description */}
          <div>
            <label htmlFor="expense-note-input" className="block text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-2 flex items-center gap-1.5">
              <FileText className="w-3.5 h-3.5" />
              <span>Note (Optional)</span>
            </label>
            <input
              id="expense-note-input"
              type="text"
              placeholder="e.g. Lunch with friends, Petrol RON95, Groceries"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              maxLength={100}
              className="w-full px-4 py-3 rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-sm font-medium focus:border-emerald-500 focus:outline-hidden placeholder:text-slate-400"
            />
          </div>
        </div>

        {/* OPTIONS & PRIMARY SAVE BUTTON */}
        {!isEditing && (
          <div className="flex items-center justify-between px-2">
            <label className="inline-flex items-center gap-2 cursor-pointer text-xs font-medium text-slate-600 dark:text-slate-400">
              <input
                type="checkbox"
                checked={saveAndKeepAdding}
                onChange={(e) => setSaveAndKeepAdding(e.target.checked)}
                className="w-4 h-4 rounded text-emerald-600 focus:ring-emerald-500"
              />
              <span>Keep form open to add multiple expenses</span>
            </label>
          </div>
        )}

        <div className="space-y-3">
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-4 rounded-2xl bg-emerald-600 hover:bg-emerald-700 active:scale-[0.99] text-white font-extrabold font-display text-base sm:text-lg shadow-lg shadow-emerald-600/30 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
          >
            <Check className="w-5 h-5 stroke-[3]" />
            <span>{isEditing ? 'UPDATE EXPENSE' : 'SAVE EXPENSE'}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setEditingExpense(null);
              setActiveTab('home');
            }}
            className="w-full py-3 rounded-2xl text-xs font-bold text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 transition-colors"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
};
