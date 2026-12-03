import React, { useState, useRef } from 'react';
import { useApp } from '../context/AppContext';
import { CURRENCY_OPTIONS } from '../lib/constants';
import { BackupData, ThemeMode } from '../types';
import {
  Settings as SettingsIcon,
  Sun,
  Moon,
  Laptop,
  Coins,
  Download,
  Upload,
  FileSpreadsheet,
  Trash2,
  Sparkles,
  ShieldCheck,
  Smartphone,
  AlertTriangle,
  CheckCircle2,
  Wifi,
  FileJson,
} from 'lucide-react';

export const SettingsView: React.FC = () => {
  const {
    settings,
    updateSettingsData,
    exportJsonBackup,
    importJsonBackup,
    exportCsvFile,
    wipeAllData,
    loadDemoData,
    removeDemoData,
    canInstall,
    triggerInstallPrompt,
    isOnline,
    showToast,
  } = useApp();

  const [showClearConfirm, setShowClearConfirm] = useState<boolean>(false);
  const [importMode, setImportMode] = useState<'replace' | 'merge'>('replace');
  const [isImporting, setIsImporting] = useState<boolean>(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleCurrencyChange = (code: string) => {
    const selected = CURRENCY_OPTIONS.find((c) => c.code === code);
    if (selected) {
      updateSettingsData({
        currency: selected.symbol,
        currencyCode: selected.code,
      });
    }
  };

  const handleThemeChange = (theme: ThemeMode) => {
    updateSettingsData({ theme });
  };

  const handleFileSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsImporting(true);
    const reader = new FileReader();

    reader.onload = async (event) => {
      try {
        const text = event.target?.result as string;
        const parsed: BackupData = JSON.parse(text);

        if (!parsed.expenses || !Array.isArray(parsed.expenses)) {
          throw new Error('File does not appear to be a valid Pocket Expense backup.');
        }

        await importJsonBackup(parsed, importMode);
      } catch (err: any) {
        showToast('Import Error', err.message || 'Failed to read JSON backup file.', 'error');
      } finally {
        setIsImporting(false);
        if (fileInputRef.current) fileInputRef.current.value = '';
      }
    };

    reader.onerror = () => {
      showToast('Read Error', 'Could not open backup file.', 'error');
      setIsImporting(false);
    };

    reader.readAsText(file);
  };

  return (
    <div className="space-y-6 max-w-3xl mx-auto pb-16">
      {/* Header */}
      <div>
        <h2 className="text-2xl sm:text-3xl font-extrabold font-display text-slate-900 dark:text-white tracking-tight">
          Settings & Data Management
        </h2>
        <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">
          Configure app appearance, local storage, backup, and preferences.
        </p>
      </div>

      {/* APPEARANCE SECTION */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200/80 dark:border-slate-800 shadow-xs space-y-4">
        <h3 className="text-sm font-extrabold font-display uppercase tracking-wider text-slate-900 dark:text-white flex items-center gap-2">
          <Sun className="w-4 h-4 text-amber-500" />
          <span>Appearance</span>
        </h3>

        <div className="grid grid-cols-3 gap-3">
          <button
            type="button"
            onClick={() => handleThemeChange('light')}
            className={`p-4 rounded-2xl border text-center transition-all flex flex-col items-center justify-center gap-2 ${
              settings.theme === 'light'
                ? 'border-emerald-500 bg-emerald-50/50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 ring-2 ring-emerald-500/20'
                : 'border-slate-200/80 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/40 text-slate-600 dark:text-slate-400'
            }`}
          >
            <Sun className="w-5 h-5 text-amber-500" />
            <span className="text-xs font-bold">Light</span>
          </button>

          <button
            type="button"
            onClick={() => handleThemeChange('dark')}
            className={`p-4 rounded-2xl border text-center transition-all flex flex-col items-center justify-center gap-2 ${
              settings.theme === 'dark'
                ? 'border-emerald-500 bg-emerald-50/50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 ring-2 ring-emerald-500/20'
                : 'border-slate-200/80 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/40 text-slate-600 dark:text-slate-400'
            }`}
          >
            <Moon className="w-5 h-5 text-indigo-400" />
            <span className="text-xs font-bold">Dark</span>
          </button>

          <button
            type="button"
            onClick={() => handleThemeChange('system')}
            className={`p-4 rounded-2xl border text-center transition-all flex flex-col items-center justify-center gap-2 ${
              settings.theme === 'system'
                ? 'border-emerald-500 bg-emerald-50/50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 ring-2 ring-emerald-500/20'
                : 'border-slate-200/80 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/40 text-slate-600 dark:text-slate-400'
            }`}
          >
            <Laptop className="w-5 h-5 text-slate-500" />
            <span className="text-xs font-bold">System</span>
          </button>
        </div>
      </div>

      {/* CURRENCY & FINANCIAL PREFERENCES */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200/80 dark:border-slate-800 shadow-xs space-y-4">
        <h3 className="text-sm font-extrabold font-display uppercase tracking-wider text-slate-900 dark:text-white flex items-center gap-2">
          <Coins className="w-4 h-4 text-emerald-500" />
          <span>Currency & Defaults</span>
        </h3>

        <div className="space-y-3">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-1.5">
              Select Currency
            </label>
            <select
              value={settings.currencyCode}
              onChange={(e) => handleCurrencyChange(e.target.value)}
              className="w-full px-4 py-2.5 rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm font-bold text-slate-900 dark:text-white focus:outline-hidden focus:border-emerald-500"
            >
              {CURRENCY_OPTIONS.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* DATA MANAGEMENT & BACKUP (Section 13 Requirement) */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200/80 dark:border-slate-800 shadow-xs space-y-4">
        <div>
          <h3 className="text-sm font-extrabold font-display uppercase tracking-wider text-slate-900 dark:text-white flex items-center gap-2">
            <Download className="w-4 h-4 text-blue-500" />
            <span>Data Backup & Restore</span>
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Because this application is 100% local, export backups regularly to keep your financial records safe.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
          {/* Export Backup JSON */}
          <button
            type="button"
            onClick={exportJsonBackup}
            className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/40 hover:bg-slate-100 dark:hover:bg-slate-800 text-left transition-colors flex items-start gap-3.5 group"
          >
            <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
              <FileJson className="w-5 h-5" />
            </div>
            <div>
              <div className="text-sm font-bold text-slate-900 dark:text-white">
                Export Backup (JSON)
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Download all expenses, budgets, recurring bills, and settings.
              </div>
            </div>
          </button>

          {/* Export CSV */}
          <button
            type="button"
            onClick={exportCsvFile}
            className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/40 hover:bg-slate-100 dark:hover:bg-slate-800 text-left transition-colors flex items-start gap-3.5 group"
          >
            <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
              <FileSpreadsheet className="w-5 h-5" />
            </div>
            <div>
              <div className="text-sm font-bold text-slate-900 dark:text-white">
                Export CSV Spreadsheet
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Open in Excel, Apple Numbers, or Google Sheets.
              </div>
            </div>
          </button>
        </div>

        {/* Restore Section */}
        <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/60 dark:border-slate-700/60 space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                Restore From Backup File
              </span>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Select a previously exported Pocket Expense JSON backup file.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <select
                value={importMode}
                onChange={(e) => setImportMode(e.target.value as any)}
                className="px-2.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-semibold text-slate-800 dark:text-slate-200"
              >
                <option value="replace">Replace All Existing</option>
                <option value="merge">Merge with Existing</option>
              </select>

              <input
                ref={fileInputRef}
                type="file"
                accept=".json,application/json"
                onChange={handleFileSelected}
                className="hidden"
              />

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={isImporting}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 dark:bg-slate-100 dark:hover:bg-white text-white dark:text-slate-900 text-xs font-bold transition-colors disabled:opacity-50"
              >
                <Upload className="w-3.5 h-3.5" />
                <span>{isImporting ? 'Importing...' : 'Select File'}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Demo Data & Danger Zone */}
        <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <div className="text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                <span>Sample Demo Data</span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Load or remove pre-populated sample expenses and recurring bills.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={loadDemoData}
                className="px-3 py-1.5 rounded-xl text-xs font-bold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/50 hover:bg-emerald-100 transition-colors"
              >
                Load Demo Data
              </button>
              <button
                type="button"
                onClick={removeDemoData}
                className="px-3 py-1.5 rounded-xl text-xs font-bold text-slate-600 dark:text-slate-400 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 transition-colors"
              >
                Clear Demo Data
              </button>
            </div>
          </div>

          <div className="pt-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <div className="text-xs font-bold text-rose-600 dark:text-rose-400">
                Clear All Data
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Permanently delete all stored expenses, budgets, and recurring records from IndexedDB.
              </p>
            </div>

            <button
              type="button"
              onClick={() => setShowClearConfirm(true)}
              className="px-3.5 py-1.5 rounded-xl text-xs font-bold text-rose-600 dark:text-rose-400 border border-rose-200 dark:border-rose-900 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors"
            >
              Clear All Data
            </button>
          </div>
        </div>
      </div>

      {/* PWA & OFFLINE PRIVACY BADGE */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200/80 dark:border-slate-800 shadow-xs space-y-4">
        <h3 className="text-sm font-extrabold font-display uppercase tracking-wider text-slate-900 dark:text-white flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-emerald-500" />
          <span>Local-Only & Privacy Architecture</span>
        </h3>

        <div className="space-y-2 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
          <p className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400 font-bold">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>Zero Backend · Zero Cloud Storage · Zero Tracking</span>
          </p>
          <p>
            All your financial entries, budgets, and personal transactions are stored exclusively inside your browser&apos;s IndexedDB sandbox. No data ever leaves your device.
          </p>
          <p className="flex items-center gap-2 font-medium text-slate-700 dark:text-slate-300">
            <Wifi className="w-4 h-4 text-blue-500 shrink-0" />
            <span>Status: {isOnline ? 'Online (Asset Caching Active)' : 'Offline (Full Functionality Available)'}</span>
          </p>
        </div>

        {canInstall && (
          <div className="pt-2">
            <button
              type="button"
              onClick={triggerInstallPrompt}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-md shadow-emerald-600/20 transition-all"
            >
              <Smartphone className="w-4 h-4" />
              <span>Install Pocket Expense App</span>
            </button>
          </div>
        )}
      </div>

      {/* Clear All Confirmation Modal */}
      {showClearConfirm && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 max-w-md w-full border border-slate-200 dark:border-slate-800 shadow-2xl space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-rose-100 dark:bg-rose-950/80 text-rose-600 dark:text-rose-400 flex items-center justify-center mx-auto">
              <AlertTriangle className="w-6 h-6" />
            </div>

            <div className="text-center">
              <h3 className="text-lg font-bold font-display text-slate-900 dark:text-white">
                Clear All Data?
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                This will delete every expense, budget, and recurring bill stored in your browser. If you want to save your records, export a backup first.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-2">
              <button
                type="button"
                onClick={() => setShowClearConfirm(false)}
                className="py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={async () => {
                  await wipeAllData();
                  setShowClearConfirm(false);
                }}
                className="py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold shadow-md shadow-rose-600/20"
              >
                Yes, Delete Everything
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
