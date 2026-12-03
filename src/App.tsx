import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Sidebar } from './components/Sidebar';
import { BottomNav } from './components/BottomNav';
import { Header } from './components/Header';
import { ToastContainer } from './components/ToastContainer';
import { DashboardView } from './components/DashboardView';
import { AddExpenseView } from './components/AddExpenseView';
import { ExpensesListView } from './components/ExpensesListView';
import { BudgetView } from './components/BudgetView';
import { RecurringView } from './components/RecurringView';
import { ReportsView } from './components/ReportsView';
import { SettingsView } from './components/SettingsView';
import { motion, AnimatePresence } from 'motion/react';
import { Loader2 } from 'lucide-react';

const MainContent: React.FC = () => {
  const { activeTab, isLoading } = useApp();

  if (isLoading) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center min-h-[60vh] text-slate-400">
        <Loader2 className="w-8 h-8 animate-spin text-emerald-500 mb-3" />
        <p className="text-xs font-semibold">Loading your local database...</p>
      </div>
    );
  }

  const renderActiveView = () => {
    switch (activeTab) {
      case 'home':
        return <DashboardView />;
      case 'add':
        return <AddExpenseView />;
      case 'expenses':
        return <ExpensesListView />;
      case 'budget':
        return <BudgetView />;
      case 'recurring':
        return <RecurringView />;
      case 'reports':
        return <ReportsView />;
      case 'settings':
        return <SettingsView />;
      default:
        return <DashboardView />;
    }
  };

  return (
    <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 pb-24 lg:pb-12">
      <AnimatePresence mode="wait">
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.15 }}
        >
          {renderActiveView()}
        </motion.div>
      </AnimatePresence>
    </main>
  );
};

export default function App() {
  return (
    <AppProvider>
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col lg:flex-row transition-colors duration-200">
        {/* Desktop Left Sidebar */}
        <Sidebar />

        {/* Main Application Area */}
        <div className="flex-1 flex flex-col min-w-0">
          {/* Top Header */}
          <Header />

          {/* Dynamic Tab View */}
          <MainContent />
        </div>

        {/* Mobile Bottom Navigation Bar */}
        <BottomNav />

        {/* Toast Notification Layer */}
        <ToastContainer />
      </div>
    </AppProvider>
  );
}
