// =============================================
// components/ThemeSwitcher/ThemeSwitcher.jsx
// =============================================

import { useState, useEffect } from 'react';
import { IconButton, Badge } from '../ui/UI';
import styles from './ThemeSwitcher.module.css';

const THEMES = {
  classic: {
    name: 'Classic',
    icon: '🌅',
    colors: {
      primary: '#4d8b5c',
      secondary: '#d4a830',
      background: 'linear-gradient(135deg, #fdf8f0 0%, #f7efe0 100%)',
    },
  },
  luxury: {
    name: 'Luxury',
    icon: '👑',
    colors: {
      primary: '#b88a18',
      secondary: '#8b6035',
      background: 'linear-gradient(135deg, #fefcfa 0%, #ede0cc 100%)',
    },
  },
  forest: {
    name: 'Forest',
    icon: '🌲',
    colors: {
      primary: '#2c5436',
      secondary: '#5a9b6c',
      background: 'linear-gradient(135deg, #d4e8d0 0%, #a8c5a0 100%)',
    },
  },
  ocean: {
    name: 'Ocean',
    icon: '🌊',
    colors: {
      primary: '#2b5f8a',
      secondary: '#5a9b6c',
      background: 'linear-gradient(135deg, #e0f2fe 0%, #bae6fd 100%)',
    },
  },
  sunset: {
    name: 'Sunset',
    icon: '🌅',
    colors: {
      primary: '#dc2626',
      secondary: '#f59e0b',
      background: 'linear-gradient(135deg, #fef3c7 0%, #fde68a 100%)',
    },
  },
};

const ThemeSwitcher = () => {
  const [currentTheme, setCurrentTheme] = useState('classic');
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    // Load saved theme from localStorage
    const savedTheme = localStorage.getItem('alif-theme') || 'classic';
    setCurrentTheme(savedTheme);
    applyTheme(savedTheme);
  }, []);

  const applyTheme = (themeName) => {
    const theme = THEMES[themeName];
    if (!theme) return;

    const root = document.documentElement;
    
    // Apply custom CSS variables for the theme
    root.style.setProperty('--theme-primary', theme.colors.primary);
    root.style.setProperty('--theme-secondary', theme.colors.secondary);
    root.style.setProperty('--theme-background', theme.colors.background);
    
    // Update body background
    document.body.style.background = theme.colors.background;
    
    // Save to localStorage
    localStorage.setItem('alif-theme', themeName);
  };

  const handleThemeChange = (themeName) => {
    setCurrentTheme(themeName);
    applyTheme(themeName);
    setIsOpen(false);
  };

  const currentThemeData = THEMES[currentTheme];

  return (
    <div className={styles.themeSwitcher}>
      <IconButton
        icon={currentThemeData.icon}
        onClick={() => setIsOpen(!isOpen)}
        variant="luxury"
        size="lg"
        ariaLabel="Switch theme"
        className={styles.themeButton}
      />
      
      {isOpen && (
        <div className={styles.themeDropdown}>
          <div className={styles.themeHeader}>
            <h4>Choose Theme</h4>
            <IconButton
              icon="×"
              onClick={() => setIsOpen(false)}
              variant="ghost"
              size="sm"
              ariaLabel="Close theme selector"
            />
          </div>
          
          <div className={styles.themeGrid}>
            {Object.entries(THEMES).map(([key, theme]) => (
              <button
                key={key}
                className={`${styles.themeOption} ${currentTheme === key ? styles.active : ''}`}
                onClick={() => handleThemeChange(key)}
                style={{
                  background: theme.colors.background,
                  borderColor: currentTheme === key ? theme.colors.primary : 'transparent',
                }}
              >
                <div className={styles.themeIcon}>{theme.icon}</div>
                <div className={styles.themeName}>{theme.name}</div>
                {currentTheme === key && (
                  <Badge variant="success" size="sm">Active</Badge>
                )}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default ThemeSwitcher;
