export type CategoryId =
  | 'food'
  | 'transport'
  | 'groceries'
  | 'bills'
  | 'shopping'
  | 'entertainment'
  | 'health'
  | 'education'
  | 'family'
  | 'other';

export interface CategoryInfo {
  id: CategoryId;
  label: string;
  iconName: string;
  emoji: string;
  colorName: string;
  colorHex: string;
  bgLight: string;
  bgDark: string;
  textLight: string;
  textDark: string;
  borderLight: string;
  borderDark: string;
  badgeBg: string;
}

export interface Expense {
  id: string;
  amount: number;
  category: CategoryId;
  date: string; // YYYY-MM-DD
  note?: string;
  recurringId?: string; // Links to recurring item if generated
  createdAt: string; // ISO 8601
  updatedAt: string; // ISO 8601
}

export interface Budget {
  id: string; // format: `budget_${YYYY-MM}`
  month: string; // format: `YYYY-MM`
  monthlyIncome: number;
  totalBudget: number;
  categoryBudgets: Partial<Record<CategoryId, number>>;
  createdAt: string;
  updatedAt: string;
}

export interface RecurringExpense {
  id: string;
  title: string;
  amount: number;
  category: CategoryId;
  dayOfMonth: number; // 1 - 31
  active: boolean;
  createdAt: string;
  updatedAt: string;
  lastProcessedMonth?: string; // YYYY-MM
}

export type ThemeMode = 'light' | 'dark' | 'system';

export interface AppSettings {
  currency: string; // e.g. "RM"
  currencyCode: string; // e.g. "MYR"
  theme: ThemeMode;
  defaultMonthlyIncome: number;
  defaultMonthlyBudget: number;
  hasDemoData: boolean;
  createdAt: string;
  updatedAt: string;
}

export type ActiveTab =
  | 'home'
  | 'add'
  | 'expenses'
  | 'budget'
  | 'recurring'
  | 'reports'
  | 'settings';

export interface BackupData {
  version: number;
  exportedAt: string;
  appName: string;
  expenses: Expense[];
  budgets: Budget[];
  recurringExpenses: RecurringExpense[];
  settings: AppSettings;
}

export interface ToastMessage {
  id: string;
  title: string;
  message?: string;
  type: 'success' | 'error' | 'warning' | 'info';
  duration?: number;
}
