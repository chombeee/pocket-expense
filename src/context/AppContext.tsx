import React, { createContext, useContext, useState, useEffect, useMemo, useCallback } from 'react';
import {
  Expense,
  Budget,
  RecurringExpense,
  AppSettings,
  ActiveTab,
  ToastMessage,
  CategoryId,
  BackupData,
} from '../types';
import {
  initializeDatabase,
  getAllExpenses,
  getExpensesByMonth,
  addExpense,
  updateExpense,
  deleteExpense,
  getBudget,
  saveBudget,
  getAllRecurring,
  addRecurring,
  updateRecurring,
  deleteRecurring,
  syncRecurringExpensesForMonth,
  getSettings,
  saveSettings,
  seedDemoData,
  purgeDemoData,
  clearAllData,
  exportBackup,
  importBackup,
  exportExpensesToCSV,
} from '../lib/db';
import { DEFAULT_SETTINGS } from '../lib/constants';
import { getCurrentYearMonth } from '../lib/formatters';

interface AppContextType {
  // Navigation & Month
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  selectedMonth: string; // YYYY-MM
  setSelectedMonth: (month: string) => void;

  // Data
  allExpenses: Expense[];
  currentMonthExpenses: Expense[];
  currentBudget: Budget;
  recurringExpenses: RecurringExpense[];
  settings: AppSettings;
  isLoading: boolean;

  // Editing state
  editingExpense: Expense | null;
  setEditingExpense: (expense: Expense | null) => void;

  // Calculated Metrics
  totalIncome: number;
  totalSpending: number;
  availableBalance: number;
  savingsAmount: number;
  savingsRate: number; // percentage 0-100
  budgetTotal: number;
  budgetUsedPercent: number;
  categorySpending: Record<CategoryId, number>;

  // Actions
  createExpense: (data: Omit<Expense, 'id' | 'createdAt' | 'updatedAt'>) => Promise<Expense>;
  modifyExpense: (expense: Expense) => Promise<Expense>;
  removeExpense: (id: string) => Promise<void>;
  
  updateCurrentBudget: (budget: Partial<Budget>) => Promise<void>;
  updateIncome: (amount: number) => Promise<void>;

  createRecurring: (item: Omit<RecurringExpense, 'id' | 'createdAt' | 'updatedAt'>) => Promise<void>;
  modifyRecurring: (item: RecurringExpense) => Promise<void>;
  toggleRecurring: (id: string, active: boolean) => Promise<void>;
  removeRecurring: (id: string) => Promise<void>;
  syncRecurring: () => Promise<number>;

  updateSettingsData: (newSettings: Partial<AppSettings>) => Promise<void>;
  loadDemoData: () => Promise<void>;
  removeDemoData: () => Promise<void>;
  wipeAllData: () => Promise<void>;
  
  exportJsonBackup: () => Promise<void>;
  importJsonBackup: (data: BackupData, mode: 'replace' | 'merge') => Promise<void>;
  exportCsvFile: () => Promise<void>;

  // Toasts
  toasts: ToastMessage[];
  showToast: (title: string, message?: string, type?: 'success' | 'error' | 'warning' | 'info', duration?: number) => void;
  removeToast: (id: string) => void;

  // PWA & Online
  isOnline: boolean;
  canInstall: boolean;
  triggerInstallPrompt: () => Promise<void>;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [activeTab, setActiveTab] = useState<ActiveTab>('home');
  const [selectedMonth, setSelectedMonth] = useState<string>(getCurrentYearMonth());
  const [allExpenses, setAllExpenses] = useState<Expense[]>([]);
  const [currentBudget, setCurrentBudget] = useState<Budget>({
    id: `budget_${getCurrentYearMonth()}`,
    month: getCurrentYearMonth(),
    monthlyIncome: 3500,
    totalBudget: 3500,
    categoryBudgets: {},
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  });
  const [recurringExpenses, setRecurringExpenses] = useState<RecurringExpense[]>([]);
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  // PWA install prompt state
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [canInstall, setCanInstall] = useState<boolean>(false);
  const [isOnline, setIsOnline] = useState<boolean>(navigator.onLine);

  const showToast = useCallback(
    (title: string, message?: string, type: 'success' | 'error' | 'warning' | 'info' = 'success', duration: number = 3500) => {
      const id = `toast_${Date.now()}_${Math.random()}`;
      const newToast: ToastMessage = { id, title, message, type, duration };
      setToasts((prev) => [...prev, newToast]);

      if (duration > 0) {
        setTimeout(() => {
          setToasts((prev) => prev.filter((t) => t.id !== id));
        }, duration);
      }
    },
    []
  );

  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  // Theme application
  useEffect(() => {
    const applyTheme = () => {
      const root = document.documentElement;
      if (settings.theme === 'dark') {
        root.classList.add('dark');
      } else if (settings.theme === 'light') {
        root.classList.remove('dark');
      } else {
        // System preference
        const isDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
        if (isDark) {
          root.classList.add('dark');
        } else {
          root.classList.remove('dark');
        }
      }
    };

    applyTheme();

    if (settings.theme === 'system') {
      const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
      const handleChange = () => applyTheme();
      mediaQuery.addEventListener('change', handleChange);
      return () => mediaQuery.removeEventListener('change', handleChange);
    }
  }, [settings.theme]);

  // Online / Offline tracking
  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      showToast('Back online', 'Connection restored', 'info', 2500);
    };
    const handleOffline = () => {
      setIsOnline(false);
      showToast('Offline Mode Active', 'All your data is saved locally on device', 'info', 3000);
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [showToast]);

  // PWA install event listener
  useEffect(() => {
    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e);
      setCanInstall(true);
    };

    const handleAppInstalled = () => {
      setDeferredPrompt(null);
      setCanInstall(false);
      showToast('Pocket Expense Installed', 'You can now launch the app directly from your home screen.', 'success');
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, [showToast]);

  const triggerInstallPrompt = async () => {
    if (!deferredPrompt) {
      showToast('Installation Info', 'To install on iOS, tap Share and select "Add to Home Screen". On desktop browsers, click the Install icon in the URL bar.', 'info', 6000);
      return;
    }

    try {
      deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      if (outcome === 'accepted') {
        showToast('Thank you!', 'Installing Pocket Expense...', 'success');
      }
      setDeferredPrompt(null);
      setCanInstall(false);
    } catch (err) {
      console.error('Install prompt error:', err);
    }
  };

  // Service worker registration
  useEffect(() => {
    if ('serviceWorker' in navigator && process.env.NODE_ENV === 'production') {
      navigator.serviceWorker
        .register('./sw.js')
        .then(() => console.log('Service Worker Registered'))
        .catch((err) => console.log('SW registration notice:', err));
    }
  }, []);

  // Reload all application data
  const refreshAllData = useCallback(async (targetMonth: string = selectedMonth) => {
    try {
      const [allExp, budget, recurring, appSettings] = await Promise.all([
        getAllExpenses(),
        getBudget(targetMonth),
        getAllRecurring(),
        getSettings(),
      ]);

      setAllExpenses(allExp);
      setCurrentBudget(budget);
      setRecurringExpenses(recurring);
      setSettings(appSettings);

      // Auto-sync recurring for this month
      await syncRecurringExpensesForMonth(targetMonth);
      const updatedExp = await getAllExpenses();
      setAllExpenses(updatedExp);
    } catch (err) {
      console.error('Failed to load local database:', err);
    }
  }, [selectedMonth]);

  // Initial Boot
  useEffect(() => {
    let mounted = true;

    async function init() {
      setIsLoading(true);
      try {
        await initializeDatabase();
        if (mounted) {
          await refreshAllData(selectedMonth);
        }
      } catch (err) {
        console.error('Error initializing DB:', err);
      } finally {
        if (mounted) setIsLoading(false);
      }
    }

    init();
    return () => {
      mounted = false;
    };
  }, []);

  // When selectedMonth changes, load its budget and sync recurring
  useEffect(() => {
    async function loadMonthBudget() {
      try {
        const budget = await getBudget(selectedMonth);
        setCurrentBudget(budget);
        await syncRecurringExpensesForMonth(selectedMonth);
        const updatedExp = await getAllExpenses();
        setAllExpenses(updatedExp);
      } catch (err) {
        console.error('Error loading month budget:', err);
      }
    }

    if (!isLoading) {
      loadMonthBudget();
    }
  }, [selectedMonth, isLoading]);

  // Filter current month expenses
  const currentMonthExpenses = useMemo(() => {
    return allExpenses.filter((exp) => exp.date.startsWith(selectedMonth));
  }, [allExpenses, selectedMonth]);

  // Calculate Category Spending
  const categorySpending = useMemo(() => {
    const map: Record<CategoryId, number> = {
      food: 0,
      transport: 0,
      groceries: 0,
      bills: 0,
      shopping: 0,
      entertainment: 0,
      health: 0,
      education: 0,
      family: 0,
      other: 0,
    };

    for (const exp of currentMonthExpenses) {
      if (map[exp.category] !== undefined) {
        map[exp.category] += exp.amount;
      } else {
        map[exp.category] = exp.amount;
      }
    }

    return map;
  }, [currentMonthExpenses]);

  // Calculate Metrics
  const totalSpending = useMemo(() => {
    return currentMonthExpenses.reduce((sum, exp) => sum + exp.amount, 0);
  }, [currentMonthExpenses]);

  const totalIncome = useMemo(() => {
    return currentBudget.monthlyIncome > 0
      ? currentBudget.monthlyIncome
      : settings.defaultMonthlyIncome || 3500;
  }, [currentBudget.monthlyIncome, settings.defaultMonthlyIncome]);

  const availableBalance = useMemo(() => {
    return totalIncome - totalSpending;
  }, [totalIncome, totalSpending]);

  const savingsAmount = useMemo(() => {
    return Math.max(0, availableBalance);
  }, [availableBalance]);

  const savingsRate = useMemo(() => {
    if (totalIncome <= 0) return 0;
    const rate = ((totalIncome - totalSpending) / totalIncome) * 100;
    return Math.max(0, Math.min(100, parseFloat(rate.toFixed(1))));
  }, [totalIncome, totalSpending]);

  const budgetTotal = useMemo(() => {
    return currentBudget.totalBudget > 0
      ? currentBudget.totalBudget
      : totalIncome;
  }, [currentBudget.totalBudget, totalIncome]);

  const budgetUsedPercent = useMemo(() => {
    if (budgetTotal <= 0) return 0;
    const pct = (totalSpending / budgetTotal) * 100;
    return parseFloat(pct.toFixed(1));
  }, [totalSpending, budgetTotal]);

  // Actions
  const createExpense = async (data: Omit<Expense, 'id' | 'createdAt' | 'updatedAt'>): Promise<Expense> => {
    const saved = await addExpense(data);
    await refreshAllData(selectedMonth);
    return saved;
  };

  const modifyExpense = async (expense: Expense): Promise<Expense> => {
    const updated = await updateExpense(expense);
    await refreshAllData(selectedMonth);
    setEditingExpense(null);
    showToast('Expense Updated', 'Your changes have been saved locally.', 'success');
    return updated;
  };

  const removeExpense = async (id: string): Promise<void> => {
    await deleteExpense(id);
    await refreshAllData(selectedMonth);
    showToast('Expense Deleted', 'Record has been removed.', 'info');
  };

  const updateCurrentBudget = async (budgetData: Partial<Budget>): Promise<void> => {
    const merged: Budget = {
      ...currentBudget,
      ...budgetData,
      month: selectedMonth,
    };
    const saved = await saveBudget(merged);
    setCurrentBudget(saved);
    showToast('Budget Updated', 'Monthly budget preferences saved.', 'success');
  };

  const updateIncome = async (amount: number): Promise<void> => {
    const merged: Budget = {
      ...currentBudget,
      monthlyIncome: amount,
    };
    const saved = await saveBudget(merged);
    setCurrentBudget(saved);
    showToast('Income Updated', `Monthly income set to ${settings.currency} ${amount.toFixed(2)}`, 'success');
  };

  const createRecurring = async (item: Omit<RecurringExpense, 'id' | 'createdAt' | 'updatedAt'>): Promise<void> => {
    await addRecurring(item);
    await refreshAllData(selectedMonth);
    showToast('Recurring Bill Added', `${item.title} will be tracked automatically each month.`, 'success');
  };

  const modifyRecurring = async (item: RecurringExpense): Promise<void> => {
    await updateRecurring(item);
    await refreshAllData(selectedMonth);
    showToast('Recurring Bill Updated', `${item.title} updated successfully.`, 'success');
  };

  const toggleRecurring = async (id: string, active: boolean): Promise<void> => {
    const item = recurringExpenses.find((r) => r.id === id);
    if (!item) return;
    await updateRecurring({ ...item, active });
    await refreshAllData(selectedMonth);
    showToast(active ? 'Recurring Bill Enabled' : 'Recurring Bill Paused', item.title, 'info');
  };

  const removeRecurring = async (id: string): Promise<void> => {
    const item = recurringExpenses.find((r) => r.id === id);
    await deleteRecurring(id);
    await refreshAllData(selectedMonth);
    showToast('Recurring Bill Deleted', item ? item.title : 'Removed', 'info');
  };

  const syncRecurring = async (): Promise<number> => {
    const count = await syncRecurringExpensesForMonth(selectedMonth);
    if (count > 0) {
      await refreshAllData(selectedMonth);
      showToast('Recurring Bills Synced', `Added ${count} scheduled bills for this month.`, 'success');
    } else {
      showToast('Up to Date', 'All active recurring bills are already tracked for this month.', 'info');
    }
    return count;
  };

  const updateSettingsData = async (newSettings: Partial<AppSettings>): Promise<void> => {
    const updated = await saveSettings(newSettings);
    setSettings(updated);
    showToast('Settings Saved', 'Your preferences have been updated.', 'success');
  };

  const loadDemoData = async (): Promise<void> => {
    await seedDemoData();
    await refreshAllData(selectedMonth);
    showToast('Demo Data Loaded', 'Sample income, expenses, and recurring bills are now ready.', 'success');
  };

  const removeDemoData = async (): Promise<void> => {
    await purgeDemoData();
    await refreshAllData(selectedMonth);
    showToast('Demo Data Removed', 'Your workspace is fresh and empty.', 'info');
  };

  const wipeAllData = async (): Promise<void> => {
    await clearAllData();
    await saveSettings({ ...DEFAULT_SETTINGS, hasDemoData: false });
    await refreshAllData(selectedMonth);
    showToast('All Data Cleared', 'All local data has been reset.', 'info');
  };

  const exportJsonBackup = async (): Promise<void> => {
    try {
      const backup = await exportBackup();
      const jsonStr = JSON.stringify(backup, null, 2);
      const blob = new Blob([jsonStr], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      const dateStr = new Date().toISOString().split('T')[0];
      a.href = url;
      a.download = `pocket-expense-backup-${dateStr}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      showToast('Backup Exported', 'JSON file downloaded successfully.', 'success');
    } catch (err) {
      console.error('Export error:', err);
      showToast('Export Failed', 'Could not export backup.', 'error');
    }
  };

  const importJsonBackup = async (data: BackupData, mode: 'replace' | 'merge'): Promise<void> => {
    try {
      const res = await importBackup(data, mode);
      await refreshAllData(selectedMonth);
      showToast('Backup Restored', res.message, 'success');
    } catch (err: any) {
      console.error('Import error:', err);
      showToast('Import Failed', err.message || 'Corrupted backup file format.', 'error');
      throw err;
    }
  };

  const exportCsvFile = async (): Promise<void> => {
    try {
      const csvStr = await exportExpensesToCSV(currentMonthExpenses.length > 0 ? currentMonthExpenses : allExpenses);
      const blob = new Blob([csvStr], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `expenses-${selectedMonth}.csv`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      showToast('CSV Exported', `Expenses for ${selectedMonth} downloaded.`, 'success');
    } catch (err) {
      console.error('CSV export error:', err);
      showToast('Export Failed', 'Could not generate CSV file.', 'error');
    }
  };

  const value = {
    activeTab,
    setActiveTab,
    selectedMonth,
    setSelectedMonth,
    allExpenses,
    currentMonthExpenses,
    currentBudget,
    recurringExpenses,
    settings,
    isLoading,
    editingExpense,
    setEditingExpense,
    totalIncome,
    totalSpending,
    availableBalance,
    savingsAmount,
    savingsRate,
    budgetTotal,
    budgetUsedPercent,
    categorySpending,
    createExpense,
    modifyExpense,
    removeExpense,
    updateCurrentBudget,
    updateIncome,
    createRecurring,
    modifyRecurring,
    toggleRecurring,
    removeRecurring,
    syncRecurring,
    updateSettingsData,
    loadDemoData,
    removeDemoData,
    wipeAllData,
    exportJsonBackup,
    importJsonBackup,
    exportCsvFile,
    toasts,
    showToast,
    removeToast,
    isOnline,
    canInstall,
    triggerInstallPrompt,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export const useApp = (): AppContextType => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
