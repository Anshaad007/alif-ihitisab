// =============================================
// components/AccessibilitySettings/AccessibilitySettings.jsx
// =============================================

import { useApp } from '../../contexts/AppContext';
import { Card, CardTitle, Button, Switch } from '../ui/UI';
import styles from './AccessibilitySettings.module.css';

export default function AccessibilitySettings() {
  const {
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
    t,
  } = useApp();

  // Announce changes to screen readers
  const announceChange = message => {
    const announcement = document.createElement('div');
    announcement.setAttribute('aria-live', 'polite');
    announcement.setAttribute('aria-atomic', 'true');
    announcement.className = 'sr-only';
    announcement.textContent = message;
    document.body.appendChild(announcement);

    setTimeout(() => {
      document.body.removeChild(announcement);
    }, 1000);
  };

  const handleLanguageChange = newLang => {
    setLanguage(newLang);
    announceChange(
      `${t('language')} ${t(newLang === 'en' ? 'english' : 'malayalam')} ${t('selected', 'selected')}`
    );
  };

  const handleFontSizeChange = newSize => {
    setFontSize(newSize);
    const sizeLabels = {
      small: t('small'),
      medium: t('medium'),
      large: t('large'),
      extraLarge: t('extraLarge'),
    };
    announceChange(`${t('fontSize')} ${sizeLabels[newSize]} ${t('selected', 'selected')}`);
  };

  const handleHighContrastChange = enabled => {
    setHighContrastMode(enabled);
    announceChange(
      `${t('highContrast', 'High Contrast')} ${enabled ? t('enabled', 'enabled') : t('disabled', 'disabled')}`
    );
  };

  const handleScreenReaderChange = enabled => {
    setScreenReaderModeEnabled(enabled);
    announceChange(
      `${t('screenReaderMode', 'Screen Reader Mode')} ${enabled ? t('enabled', 'enabled') : t('disabled', 'disabled')}`
    );
  };

  const handleDarkModeChange = enabled => {
    setDarkModeEnabled(enabled);
    announceChange(
      `${t('darkMode', 'Dark Mode')} ${enabled ? t('enabled', 'enabled') : t('disabled', 'disabled')}`
    );
  };

  return (
    <Card>
      <CardTitle>{t('accessibility', 'Accessibility & Preferences')}</CardTitle>

      <div className={styles.settings}>
        {/* Language Selection */}
        <div className={styles.settingGroup}>
          <label className={styles.groupLabel}>{t('language')}</label>
          <div
            className={styles.languageOptions}
            role="radiogroup"
            aria-labelledby="language-label"
          >
            <button
              className={`${styles.languageButton} ${language === 'en' ? styles.active : ''}`}
              onClick={() => handleLanguageChange('en')}
              aria-pressed={language === 'en'}
              role="radio"
              aria-checked={language === 'en'}
            >
              {t('english')}
            </button>
            <button
              className={`${styles.languageButton} ${language === 'ml' ? styles.active : ''}`}
              onClick={() => handleLanguageChange('ml')}
              aria-pressed={language === 'ml'}
              role="radio"
              aria-checked={language === 'ml'}
            >
              {t('malayalam')}
            </button>
          </div>
        </div>

        {/* Font Size Selection */}
        <div className={styles.settingGroup}>
          <label className={styles.groupLabel}>{t('fontSize')}</label>
          <div
            className={styles.fontSizeOptions}
            role="radiogroup"
            aria-labelledby="font-size-label"
          >
            {[
              { value: 'small', label: t('small') },
              { value: 'medium', label: t('medium') },
              { value: 'large', label: t('large') },
              { value: 'extraLarge', label: t('extraLarge') },
            ].map(({ value, label }) => (
              <button
                key={value}
                className={`${styles.fontSizeButton} ${fontSize === value ? styles.active : ''}`}
                onClick={() => handleFontSizeChange(value)}
                aria-pressed={fontSize === value}
                role="radio"
                aria-checked={fontSize === value}
                style={{
                  fontSize:
                    value === 'small'
                      ? '0.875rem'
                      : value === 'medium'
                        ? '1rem'
                        : value === 'large'
                          ? '1.125rem'
                          : '1.25rem',
                }}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* Accessibility Toggles */}
        <div className={styles.settingGroup}>
          <div className={styles.toggleRow}>
            <div className={styles.toggleInfo}>
              <label htmlFor="high-contrast" className={styles.toggleLabel}>
                {t('highContrast', 'High Contrast Mode')}
              </label>
              <p className={styles.toggleDescription}>
                {t('highContrastDesc', 'Increases contrast for better visibility')}
              </p>
            </div>
            <Switch
              id="high-contrast"
              checked={highContrast}
              onChange={handleHighContrastChange}
              aria-describedby="high-contrast-desc"
            />
          </div>

          <div className={styles.toggleRow}>
            <div className={styles.toggleInfo}>
              <label htmlFor="dark-mode" className={styles.toggleLabel}>
                {t('darkMode', 'Dark Mode')}
              </label>
              <p className={styles.toggleDescription}>
                {t('darkModeDesc', 'Switch to dark theme for better viewing in low light')}
              </p>
            </div>
            <Switch
              id="dark-mode"
              checked={darkMode}
              onChange={handleDarkModeChange}
              aria-describedby="dark-mode-desc"
            />
          </div>

          <div className={styles.toggleRow}>
            <div className={styles.toggleInfo}>
              <label htmlFor="screen-reader" className={styles.toggleLabel}>
                {t('screenReaderMode', 'Screen Reader Optimizations')}
              </label>
              <p className={styles.toggleDescription}>
                {t('screenReaderDesc', 'Enhanced voice guidance and navigation')}
              </p>
            </div>
            <Switch
              id="screen-reader"
              checked={screenReaderMode}
              onChange={handleScreenReaderChange}
              aria-describedby="screen-reader-desc"
            />
          </div>
        </div>

        {/* Keyboard Shortcuts */}
        <div className={styles.settingGroup}>
          <label className={styles.groupLabel}>{t('keyboardShortcuts')}</label>
          <div className={styles.shortcutsInfo}>
            <p className={styles.shortcutsDescription}>
              {t('shortcutsDesc', 'Use keyboard shortcuts for faster navigation')}
            </p>
            <Button
              onClick={() => window.dispatchEvent(new CustomEvent('show-shortcuts'))}
              variant="secondary"
              aria-label={t('showShortcuts', 'Show keyboard shortcuts')}
            >
              {t('showShortcuts', 'Show Shortcuts')}
            </Button>
          </div>
        </div>

        {/* Screen Reader Hint */}
        <div className={styles.hint}>
          <p className={styles.hintText}>💡 {t('screenReaderHint')}</p>
        </div>
      </div>
    </Card>
  );
}
