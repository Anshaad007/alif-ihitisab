// =============================================
// contexts/AppContext.jsx — App-wide Context
// =============================================

import { createContext, useContext, useState, useEffect } from 'react';
import { initLanguage, setLanguage as setLang, getLanguage, t } from '../utils/i18n';

const AppContext = createContext();

export function AppProvider({ children }) {
  const [language, setLanguageState] = useState('en');
  const [fontSize, setFontSizeState] = useState('medium');
  const [highContrast, setHighContrast] = useState(false);
  const [screenReaderMode, setScreenReaderMode] = useState(false);
  const [darkMode, setDarkMode] = useState(false);

  // Initialize settings from localStorage
  useEffect(() => {
    initLanguage();
    setLanguageState(getLanguage());

    const savedFontSize = localStorage.getItem('alif-font-size');
    if (savedFontSize) setFontSizeState(savedFontSize);

    const savedHighContrast = localStorage.getItem('alif-high-contrast') === 'true';
    setHighContrast(savedHighContrast);

    const savedScreenReader = localStorage.getItem('alif-screen-reader') === 'true';
    setScreenReaderMode(savedScreenReader);

    const savedDarkMode = localStorage.getItem('alif-dark-mode') === 'true';
    setDarkMode(savedDarkMode);

    // Apply dark mode class on initialization
    if (savedDarkMode) {
      document.documentElement.classList.add('dark-mode');
      document.documentElement.setAttribute('data-theme', 'dark');
    }
  }, []);

  // Update language
  const setLanguage = lang => {
    setLang(lang);
    setLanguageState(lang);
  };

  // Update font size
  const setFontSize = size => {
    setFontSizeState(size);
    localStorage.setItem('alif-font-size', size);
    document.documentElement.style.setProperty(
      '--font-size-multiplier',
      size === 'small' ? '0.875' : size === 'medium' ? '1' : size === 'large' ? '1.125' : '1.25'
    );
  };

  // Update dark mode
  const setDarkModeEnabled = enabled => {
    setDarkMode(enabled);
    localStorage.setItem('alif-dark-mode', enabled);
    if (enabled) {
      document.documentElement.classList.add('dark-mode');
      document.documentElement.setAttribute('data-theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark-mode');
      document.documentElement.removeAttribute('data-theme');
    }
  };

  // Update accessibility settings
  const setHighContrastMode = enabled => {
    setHighContrast(enabled);
    localStorage.setItem('alif-high-contrast', enabled);
    document.documentElement.classList.toggle('high-contrast', enabled);
  };

  const setScreenReaderModeEnabled = enabled => {
    setScreenReaderMode(enabled);
    localStorage.setItem('alif-screen-reader', enabled);
  };

  // Keyboard shortcuts handler
  useEffect(() => {
    const handleKeyDown = e => {
      // Only handle shortcuts when not typing in inputs
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;

      switch (e.key) {
        case '?':
          e.preventDefault();
          // Show shortcuts modal
          window.dispatchEvent(new CustomEvent('show-shortcuts'));
          break;
        case 'h':
          if (e.ctrlKey || e.metaKey) {
            e.preventDefault();
            // Go to home/daily tab
            window.dispatchEvent(new CustomEvent('navigate-tab', { detail: 'daily' }));
          }
          break;
        case 'c':
          if (e.ctrlKey || e.metaKey) {
            e.preventDefault();
            window.dispatchEvent(new CustomEvent('navigate-tab', { detail: 'calendar' }));
          }
          break;
        case 'a':
          if (e.ctrlKey || e.metaKey) {
            e.preventDefault();
            window.dispatchEvent(new CustomEvent('navigate-tab', { detail: 'analytics' }));
          }
          break;
        case 'b':
          if (e.ctrlKey || e.metaKey) {
            e.preventDefault();
            window.dispatchEvent(new CustomEvent('navigate-tab', { detail: 'badges' }));
          }
          break;
        case 'r':
          if (e.ctrlKey || e.metaKey) {
            e.preventDefault();
            window.dispatchEvent(new CustomEvent('navigate-tab', { detail: 'reminders' }));
          }
          break;
        case 'p':
          if (e.ctrlKey || e.metaKey) {
            e.preventDefault();
            window.dispatchEvent(new CustomEvent('navigate-tab', { detail: 'report' }));
          }
          break;
        case 's':
          if (e.ctrlKey || e.metaKey) {
            e.preventDefault();
            window.dispatchEvent(new CustomEvent('navigate-tab', { detail: 'setup' }));
          }
          break;
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, []);

  const value = {
    language,
    setLanguage,
    fontSize,
    setFontSize,
    highContrast,
    setHighContrastMode,
    screenReaderMode,
    setScreenReaderModeEnabled,
    darkMode,
    setDarkModeEnabled,
    t: (key, fallback) => t(key, fallback),
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within AppProvider');
  }
  return context;
}
