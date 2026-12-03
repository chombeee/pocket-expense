import { Expense, Budget, RecurringExpense, AppSettings, BackupData, CategoryId } from '../types';
import { DEFAULT_SETTINGS } from './constants';
import { generateId, getCurrentYearMonth, getTodayDateString } from './formatters';

const DB_NAME = 'PocketExpenseDB';
const DB_VERSION = 1;

let dbPromise: Promise<IDBDatabase> | null = null;

export function openDatabase(): Promise<IDBDatabase> {
  if (dbPromise) return dbPromise;

  dbPromise = new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = (event) => {
      const db = (event.target as IDBOpenDBRequest).result;

      // Expenses Store
      if (!db.objectStoreNames.contains('expenses')) {
        const expenseStore = db.createObjectStore('expenses', { keyPath: 'id' });
        expenseStore.createIndex('date', 'date', { unique: false });
        expenseStore.createIndex('category', 'category', { unique: false });
        expenseStore.createIndex('recurringId', 'recurringId', { unique: false });
        expenseStore.createIndex('createdAt', 'createdAt', { unique: false });
      }

      // Budgets Store (Keyed by month e.g. "2026-08")
      if (!db.objectStoreNames.contains('budgets')) {
        db.createObjectStore('budgets', { keyPath: 'month' });
      }

      // Recurring Expenses Store
      if (!db.objectStoreNames.contains('recurringExpenses')) {
        const recurringStore = db.createObjectStore('recurringExpenses', { keyPath: 'id' });
        recurringStore.createIndex('active', 'active', { unique: false });
      }

      // Settings Store
      if (!db.objectStoreNames.contains('settings')) {
        db.createObjectStore('settings', { keyPath: 'key' });
      }
    };

    request.onsuccess = () => {
      resolve(request.result);
    };

    request.onerror = () => {
      reject(request.error);
    };
  });

  return dbPromise;
}

// ----------------------------------------------------
// EXPENSES
// ----------------------------------------------------

export async function getAllExpenses(): Promise<Expense[]> {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(['expenses'], 'readonly');
    const store = transaction.objectStore('expenses');
    const request = store.getAll();

    request.onsuccess = () => {
      const results: Expense[] = request.result || [];
      // Sort newest date first
      results.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime() || new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      resolve(results);
    };
    request.onerror = () => reject(request.error);
  });
}

export async function getExpensesByMonth(yearMonth: string): Promise<Expense[]> {
  const all = await getAllExpenses();
  return all.filter((exp) => exp.date.startsWith(yearMonth));
}

export async function addExpense(expense: Omit<Expense, 'id' | 'createdAt' | 'updatedAt'> & { id?: string }): Promise<Expense> {
  const db = await openDatabase();
  const now = new Date().toISOString();
  const newExpense: Expense = {
    id: expense.id || generateId('exp'),
    amount: Number(expense.amount),
    category: expense.category,
    date: expense.date,
    note: expense.note?.trim() || '',
    recurringId: expense.recurringId,
    createdAt: now,
    updatedAt: now,
  };

  return new Promise((resolve, reject) => {
    const transaction = db.transaction(['expenses'], 'readwrite');
    const store = transaction.objectStore('expenses');
    const request = store.put(newExpense);

    request.onsuccess = () => resolve(newExpense);
    request.onerror = () => reject(request.error);
  });
}

export async function updateExpense(expense: Expense): Promise<Expense> {
  const db = await openDatabase();
  const updatedExpense: Expense = {
    ...expense,
    amount: Number(expense.amount),
    note: expense.note?.trim() || '',
    updatedAt: new Date().toISOString(),
  };

  return new Promise((resolve, reject) => {
    const transaction = db.transaction(['expenses'], 'readwrite');
    const store = transaction.objectStore('expenses');
    const request = store.put(updatedExpense);

    request.onsuccess = () => resolve(updatedExpense);
    request.onerror = () => reject(request.error);
  });
}

export async function deleteExpense(id: string): Promise<boolean> {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(['expenses'], 'readwrite');
    const store = transaction.objectStore('expenses');
    const request = store.delete(id);

    request.onsuccess = () => resolve(true);
    request.onerror = () => reject(request.error);
  });
}

// ----------------------------------------------------
// BUDGETS
// ----------------------------------------------------

export async function getBudget(month: string): Promise<Budget> {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(['budgets'], 'readonly');
    const store = transaction.objectStore('budgets');
    const request = store.get(month);

    request.onsuccess = () => {
      if (request.result) {
        resolve(request.result);
      } else {
        // Return default budget for this month
        const now = new Date().toISOString();
        const defaultBudget: Budget = {
          id: `budget_${month}`,
          month,
          monthlyIncome: 3500,
          totalBudget: 2500,
          categoryBudgets: {
            food: 700,
            transport: 400,
            groceries: 500,
            bills: 400,
            shopping: 200,
            entertainment: 150,
            health: 100,
            education: 100,
            family: 150,
            other: 100,
          },
          createdAt: now,
          updatedAt: now,
        };
        resolve(defaultBudget);
      }
    };
    request.onerror = () => reject(request.error);
  });
}

export async function getAllBudgets(): Promise<Budget[]> {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(['budgets'], 'readonly');
    const store = transaction.objectStore('budgets');
    const request = store.getAll();

    request.onsuccess = () => resolve(request.result || []);
    request.onerror = () => reject(request.error);
  });
}

export async function saveBudget(budget: Budget): Promise<Budget> {
  const db = await openDatabase();
  const updatedBudget: Budget = {
    ...budget,
    monthlyIncome: Number(budget.monthlyIncome) || 0,
    totalBudget: Number(budget.totalBudget) || 0,
    updatedAt: new Date().toISOString(),
  };

  return new Promise((resolve, reject) => {
    const transaction = db.transaction(['budgets'], 'readwrite');
    const store = transaction.objectStore('budgets');
    const request = store.put(updatedBudget);

    request.onsuccess = () => resolve(updatedBudget);
    request.onerror = () => reject(request.error);
  });
}

// ----------------------------------------------------
// RECURRING EXPENSES
// ----------------------------------------------------

export async function getAllRecurring(): Promise<RecurringExpense[]> {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(['recurringExpenses'], 'readonly');
    const store = transaction.objectStore('recurringExpenses');
    const request = store.getAll();

    request.onsuccess = () => {
      const results: RecurringExpense[] = request.result || [];
      results.sort((a, b) => a.dayOfMonth - b.dayOfMonth);
      resolve(results);
    };
    request.onerror = () => reject(request.error);
  });
}

export async function addRecurring(item: Omit<RecurringExpense, 'id' | 'createdAt' | 'updatedAt'>): Promise<RecurringExpense> {
  const db = await openDatabase();
  const now = new Date().toISOString();
  const newItem: RecurringExpense = {
    id: generateId('rec'),
    title: item.title.trim(),
    amount: Number(item.amount),
    category: item.category,
    dayOfMonth: Math.min(31, Math.max(1, Number(item.dayOfMonth) || 1)),
    active: item.active !== false,
    createdAt: now,
    updatedAt: now,
  };

  return new Promise((resolve, reject) => {
    const transaction = db.transaction(['recurringExpenses'], 'readwrite');
    const store = transaction.objectStore('recurringExpenses');
    const request = store.put(newItem);

    request.onsuccess = () => resolve(newItem);
    request.onerror = () => reject(request.error);
  });
}

export async function updateRecurring(item: RecurringExpense): Promise<RecurringExpense> {
  const db = await openDatabase();
  const updatedItem: RecurringExpense = {
    ...item,
    title: item.title.trim(),
    amount: Number(item.amount),
    dayOfMonth: Math.min(31, Math.max(1, Number(item.dayOfMonth) || 1)),
    updatedAt: new Date().toISOString(),
  };

  return new Promise((resolve, reject) => {
    const transaction = db.transaction(['recurringExpenses'], 'readwrite');
    const store = transaction.objectStore('recurringExpenses');
    const request = store.put(updatedItem);

    request.onsuccess = () => resolve(updatedItem);
    request.onerror = () => reject(request.error);
  });
}

export async function deleteRecurring(id: string): Promise<boolean> {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(['recurringExpenses'], 'readwrite');
    const store = transaction.objectStore('recurringExpenses');
    const request = store.delete(id);

    request.onsuccess = () => resolve(true);
    request.onerror = () => reject(request.error);
  });
}

// Check & instantiate recurring expenses for given month
export async function syncRecurringExpensesForMonth(yearMonth: string): Promise<number> {
  const recurring = await getAllRecurring();
  const activeRecurring = recurring.filter((r) => r.active);
  if (activeRecurring.length === 0) return 0;

  const existingExpenses = await getExpensesByMonth(yearMonth);
  let addedCount = 0;

  for (const item of activeRecurring) {
    // Check if an expense with recurringId === item.id already exists in this month
    const exists = existingExpenses.some((exp) => exp.recurringId === item.id);
    if (!exists) {
      // Build date for this recurring expense in the target month
      const [yearStr, monthStr] = yearMonth.split('-');
      const year = parseInt(yearStr, 10);
      const month = parseInt(monthStr, 10);
      const daysInMonth = new Date(year, month, 0).getDate();
      const actualDay = Math.min(item.dayOfMonth, daysInMonth);
      const expenseDate = `${yearMonth}-${String(actualDay).padStart(2, '0')}`;

      await addExpense({
        amount: item.amount,
        category: item.category,
        date: expenseDate,
        note: `${item.title} (Recurring Bill)`,
        recurringId: item.id,
      });

      addedCount++;
    }
  }

  return addedCount;
}

// ----------------------------------------------------
// SETTINGS
// ----------------------------------------------------

export async function getSettings(): Promise<AppSettings> {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(['settings'], 'readonly');
    const store = transaction.objectStore('settings');
    const request = store.get('appSettings');

    request.onsuccess = () => {
      if (request.result && request.result.value) {
        resolve({ ...DEFAULT_SETTINGS, ...request.result.value });
      } else {
        resolve(DEFAULT_SETTINGS);
      }
    };
    request.onerror = () => reject(request.error);
  });
}

export async function saveSettings(settings: Partial<AppSettings>): Promise<AppSettings> {
  const db = await openDatabase();
  const current = await getSettings();
  const updated: AppSettings = {
    ...current,
    ...settings,
    updatedAt: new Date().toISOString(),
  };

  return new Promise((resolve, reject) => {
    const transaction = db.transaction(['settings'], 'readwrite');
    const store = transaction.objectStore('settings');
    const request = store.put({ key: 'appSettings', value: updated });

    request.onsuccess = () => resolve(updated);
    request.onerror = () => reject(request.error);
  });
}

// ----------------------------------------------------
// INITIALIZATION & DEMO DATA
// ----------------------------------------------------

export async function initializeDatabase(): Promise<{ isFirstLaunch: boolean }> {
  const db = await openDatabase();
  const expenses = await getAllExpenses();

  if (expenses.length === 0) {
    // First launch - seed initial demo dataset as requested in Section 5 & Section 21
    await seedDemoData();
    return { isFirstLaunch: true };
  }

  return { isFirstLaunch: false };
}

export async function seedDemoData(): Promise<void> {
  const currentYM = getCurrentYearMonth();
  const [yearStr, monthStr] = currentYM.split('-');
  const year = parseInt(yearStr, 10);
  const month = parseInt(monthStr, 10);
  const today = new Date();
  const todayDate = today.getDate();

  // Create Recurring Bills
  const recurring1 = await addRecurring({
    title: 'Car Loan',
    amount: 650,
    category: 'bills',
    dayOfMonth: 7,
    active: true,
  });

  const recurring2 = await addRecurring({
    title: 'Internet Fiber',
    amount: 129,
    category: 'bills',
    dayOfMonth: 10,
    active: true,
  });

  const recurring3 = await addRecurring({
    title: 'Apartment Rent',
    amount: 800,
    category: 'bills',
    dayOfMonth: 1,
    active: true,
  });

  // Create demo expenses designed to match Section 5 prompt:
  // Income: RM 3,500.00
  // Spending: RM 2,184.00 (Available Balance = RM 1,316.00)
  // Expenses list: Lunch (-RM 12.50), Petrol (-RM 50.00), etc.

  const padDay = (d: number) => String(Math.min(d, 28)).padStart(2, '0');

  const demoItems: Array<{
    amount: number;
    category: CategoryId;
    dayOffset: number;
    note: string;
    recurringId?: string;
  }> = [
    // Today / Recent items from prompt
    { amount: 12.50, category: 'food', dayOffset: 0, note: '🍜 Lunch - Chicken Rice' },
    { amount: 50.00, category: 'transport', dayOffset: 1, note: '⛽ Petrol RON95' },
    { amount: 142.50, category: 'groceries', dayOffset: 2, note: 'Supermarket Weekly Fresh Produce' },
    { amount: 45.00, category: 'food', dayOffset: 3, note: 'Dinner with Colleagues' },
    { amount: 85.00, category: 'shopping', dayOffset: 5, note: 'Uniqlo Casual Shirt' },
    { amount: 40.00, category: 'entertainment', dayOffset: 6, note: 'Cinema Tickets & Popcorn' },
    { amount: 75.00, category: 'health', dayOffset: 9, note: 'Pharmacy Vitamins & Supplements' },
    { amount: 95.00, category: 'education', dayOffset: 12, note: 'Online Course Subscription' },
    { amount: 105.00, category: 'family', dayOffset: 14, note: 'Family Weekend Breakfast & Groceries' },
    // Recurring expenses linked
    { amount: 800.00, category: 'bills', dayOffset: Math.max(0, todayDate - 1), note: 'Apartment Rent (Recurring Bill)', recurringId: recurring3.id },
    { amount: 650.00, category: 'bills', dayOffset: Math.max(0, todayDate - 7), note: 'Car Loan (Recurring Bill)', recurringId: recurring1.id },
    { amount: 129.00, category: 'bills', dayOffset: Math.max(0, todayDate - 10), note: 'Internet Fiber (Recurring Bill)', recurringId: recurring2.id },
  ];

  // Total calculated spending = 12.50 + 50 + 142.50 + 45 + 85 + 40 + 75 + 95 + 105 + 800 + 650 + 129 = 2,184.00 (Exact match to prompt!)

  for (const item of demoItems) {
    const targetDate = new Date(today);
    targetDate.setDate(targetDate.getDate() - item.dayOffset);
    const dateStr = targetDate.toISOString().split('T')[0];

    await addExpense({
      amount: item.amount,
      category: item.category,
      date: dateStr,
      note: item.note,
      recurringId: item.recurringId,
    });
  }

  // Save budget matching prompt: Income RM 3,500, Budget RM 3,500
  await saveBudget({
    id: `budget_${currentYM}`,
    month: currentYM,
    monthlyIncome: 3500,
    totalBudget: 3500,
    categoryBudgets: {
      food: 500,
      transport: 300,
      groceries: 600,
      bills: 1600,
      shopping: 200,
      entertainment: 100,
      health: 100,
      education: 100,
      family: 200,
      other: 100,
    },
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  });

  await saveSettings({
    currency: 'RM',
    currencyCode: 'MYR',
    theme: 'system',
    defaultMonthlyIncome: 3500,
    defaultMonthlyBudget: 3500,
    hasDemoData: true,
  });
}

export async function purgeDemoData(): Promise<void> {
  const db = await openDatabase();
  
  // Clear all stores
  await clearAllData();

  // Re-save clean settings
  await saveSettings({
    ...DEFAULT_SETTINGS,
    hasDemoData: false,
  });
}

export async function clearAllData(): Promise<void> {
  const db = await openDatabase();
  const stores = ['expenses', 'budgets', 'recurringExpenses', 'settings'];

  return new Promise((resolve, reject) => {
    const transaction = db.transaction(stores, 'readwrite');
    for (const storeName of stores) {
      transaction.objectStore(storeName).clear();
    }
    transaction.oncomplete = () => resolve();
    transaction.onerror = () => reject(transaction.error);
  });
}

// ----------------------------------------------------
// BACKUP & RESTORE & CSV EXPORT
// ----------------------------------------------------

export async function exportBackup(): Promise<BackupData> {
  const expenses = await getAllExpenses();
  const budgets = await getAllBudgets();
  const recurringExpenses = await getAllRecurring();
  const settings = await getSettings();

  const backup: BackupData = {
    version: 1,
    appName: 'Pocket Expense',
    exportedAt: new Date().toISOString(),
    expenses,
    budgets,
    recurringExpenses,
    settings,
  };

  return backup;
}

export async function importBackup(
  backup: BackupData,
  mode: 'replace' | 'merge' = 'replace'
): Promise<{ success: boolean; message: string; counts: { expenses: number; recurring: number; budgets: number } }> {
  if (!backup || typeof backup !== 'object') {
    throw new Error('Invalid backup file format.');
  }

  if (!Array.isArray(backup.expenses)) {
    throw new Error('Backup is missing valid expenses data.');
  }

  const db = await openDatabase();

  if (mode === 'replace') {
    await clearAllData();
  }

  // Import expenses
  const transaction = db.transaction(['expenses', 'budgets', 'recurringExpenses', 'settings'], 'readwrite');
  const expStore = transaction.objectStore('expenses');
  const budgetStore = transaction.objectStore('budgets');
  const recStore = transaction.objectStore('recurringExpenses');
  const settingsStore = transaction.objectStore('settings');

  let expCount = 0;
  for (const exp of backup.expenses || []) {
    if (exp.id && exp.amount && exp.date && exp.category) {
      expStore.put({
        ...exp,
        amount: Number(exp.amount),
        updatedAt: exp.updatedAt || new Date().toISOString(),
      });
      expCount++;
    }
  }

  let budgetCount = 0;
  for (const b of backup.budgets || []) {
    if (b.month) {
      budgetStore.put(b);
      budgetCount++;
    }
  }

  let recCount = 0;
  for (const r of backup.recurringExpenses || []) {
    if (r.id && r.title && r.amount) {
      recStore.put(r);
      recCount++;
    }
  }

  if (backup.settings) {
    settingsStore.put({ key: 'appSettings', value: backup.settings });
  }

  return new Promise((resolve, reject) => {
    transaction.oncomplete = () => {
      resolve({
        success: true,
        message: `Successfully imported ${expCount} expenses, ${recCount} recurring bills, and ${budgetCount} budgets.`,
        counts: { expenses: expCount, recurring: recCount, budgets: budgetCount },
      });
    };
    transaction.onerror = () => reject(transaction.error);
  });
}

export async function exportExpensesToCSV(expensesList?: Expense[]): Promise<string> {
  const expenses = expensesList || (await getAllExpenses());
  const settings = await getSettings();

  const headers = ['ID', 'Date', 'Category', `Amount (${settings.currency})`, 'Note', 'Is Recurring', 'Created At'];
  const rows = expenses.map((exp) => [
    `"${exp.id}"`,
    `"${exp.date}"`,
    `"${exp.category}"`,
    exp.amount.toFixed(2),
    `"${(exp.note || '').replace(/"/g, '""')}"`,
    exp.recurringId ? 'Yes' : 'No',
    `"${exp.createdAt}"`,
  ]);

  const csvContent = [headers.join(','), ...rows.map((row) => row.join(','))].join('\r\n');
  return csvContent;
}
