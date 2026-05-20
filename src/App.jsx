// =============================================
// App.jsx — Root Component
// =============================================

import { useState, useEffect } from 'react';
import './styles/global.css';
import styles from './App.module.css';

// Components
import Header from './components/Header/Header';
import Navigation from './components/Navigation/Navigation';
import Dashboard from './components/Dashboard/Dashboard';
import DailyTab from './components/DailyTab/DailyTab';
import CalendarTab from './components/CalendarTab/CalendarTab';
import AnalyticsTab from './components/AnalyticsTab/AnalyticsTab';
import BadgesTab from './components/BadgesTab/BadgesTab';
import RemindersTab from './components/RemindersTab/RemindersTab';
import ReportTab from './components/ReportTab/ReportTab';
import SetupTab from './components/SetupTab/SetupTab';
import KeyboardShortcuts from './components/KeyboardShortcuts/KeyboardShortcuts';
import ToastContainer, { useToast } from './components/Toast/ToastContainer';

// Utilities
import { initializeReminders } from './utils/notifications';

// Contexts
import { AppProvider } from './contexts/AppContext';

// Hooks
import { useAppState, useDailyQuote } from './hooks/useAppState';

function AppContent() {
  const [activeTab, setActiveTab] = useState('daily');
  const [showShortcuts, setShowShortcuts] = useState(false);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const { profile, saveProfile, monthData, toggleTask, days, ready } = useAppState();
  const { quote, refreshQuote } = useDailyQuote();
  const toast = useToast();

  // Initialize reminders on app load
  useEffect(() => {
    if (ready) {
      initializeReminders(profile);
    }
  }, [ready, profile]);

  // Show loading state
  if (!ready) {
    return <div style={{padding: '20px', background: 'white', color: 'black'}}>Loading...</div>;
  }

  return (
    <div className={styles.app}>
      <Header profile={profile} collapsed={false} />
      <ToastContainer toasts={toast.toasts} removeToast={toast.removeToast} />
      <KeyboardShortcuts onOpen={() => setShowShortcuts(true)} onClose={() => setShowShortcuts(false)} isOpen={showShortcuts} />

      <div className={styles.appContainer}>
        {!profile ? (
          <div className={styles.noProfile}>
            <div className={styles.noProfileIcon}>📝</div>
            <div className={styles.noProfileText}>No Profile Set</div>
            <div className={styles.noProfileSub}>
              Please go to the Setup tab and create your profile to get started with your Islamic habit tracking journey.
            </div>
          </div>
        ) : (
          <>
            <Navigation active={activeTab} setActive={tab => {
              setIsTransitioning(true);
              setActiveTab(tab);
              setTimeout(() => setIsTransitioning(false), 320);
            }} />

            <div className={isTransitioning ? styles.tabTransition : ''}>
              {activeTab === 'dashboard' && <Dashboard profile={profile} monthData={monthData} days={days} />}
              {activeTab === 'daily' && <DailyTab profile={profile} monthData={monthData} toggleTask={toggleTask} days={days} quote={quote} onRefreshQuote={refreshQuote} />}
              {activeTab === 'calendar' && <CalendarTab monthData={monthData} days={days} profile={profile} />}
              {activeTab === 'analytics' && <AnalyticsTab monthData={monthData} days={days} profile={profile} />}
              {activeTab === 'badges' && <BadgesTab monthData={monthData} days={days} profile={profile} />}
              {activeTab === 'reminders' && <RemindersTab profile={profile} />}
              {activeTab === 'report' && <ReportTab monthData={monthData} days={days} profile={profile} />}
              {activeTab === 'setup' && <SetupTab profile={profile} saveProfile={saveProfile} onNavigate={tab => setActiveTab(tab)} />}
            </div>
          </>
        )}
      </div>

      <footer className={styles.footer}>
        <div className={styles.footerArabic}>بِسْمِ اللهِ الرَّحْمٰنِ الرَّحِيْمِ</div>
        <div>ALIF Online Moral School • Ihtisab Tracker • © 2024</div>
      </footer>
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}
