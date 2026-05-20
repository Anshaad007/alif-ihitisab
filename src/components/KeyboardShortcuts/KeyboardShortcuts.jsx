// =============================================
// components/KeyboardShortcuts/KeyboardShortcuts.jsx
// =============================================

import { useEffect, useState } from 'react';
import styles from './KeyboardShortcuts.module.css';

export default function KeyboardShortcuts({ isOpen, onClose }) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);

    const handleEscape = e => {
      if (e.key === 'Escape') onClose();
    };

    const handleShowShortcuts = () => {
      setMounted(true);
    };

    if (isOpen) {
      document.addEventListener('keydown', handleEscape);
      document.body.style.overflow = 'hidden';
    }

    window.addEventListener('show-shortcuts', handleShowShortcuts);

    return () => {
      document.removeEventListener('keydown', handleEscape);
      document.body.style.overflow = 'unset';
      window.removeEventListener('show-shortcuts', handleShowShortcuts);
    };
  }, [isOpen, onClose]);

  if (!mounted && !isOpen) return null;

  const shortcuts = [
    { key: 'Ctrl/Cmd + H', description: 'Go to Daily tab' },
    { key: 'Ctrl/Cmd + C', description: 'Go to Calendar tab' },
    { key: 'Ctrl/Cmd + A', description: 'Go to Analytics tab' },
    { key: 'Ctrl/Cmd + B', description: 'Go to Badges tab' },
    { key: 'Ctrl/Cmd + R', description: 'Go to Reminders tab' },
    { key: 'Ctrl/Cmd + P', description: 'Go to Report tab' },
    { key: 'Ctrl/Cmd + S', description: 'Go to Setup tab' },
    { key: '?', description: 'Show this shortcuts help' },
    { key: 'Tab', description: 'Navigate between elements' },
    { key: 'Enter/Space', description: 'Activate buttons and links' },
    { key: 'Escape', description: 'Close modals and menus' },
  ];

  return (
    <div
      className={`${styles.overlay} ${isOpen ? styles.open : ''}`}
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="shortcuts-title"
    >
      <div className={styles.modal} onClick={e => e.stopPropagation()} role="document">
        <header className={styles.header}>
          <h2 id="shortcuts-title" className={styles.title}>
            Keyboard Shortcuts
          </h2>
          <button
            className={styles.closeButton}
            onClick={onClose}
            aria-label="Close shortcuts help"
          >
            ✕
          </button>
        </header>

        <div className={styles.content}>
          <div className={styles.description}>
            Use these keyboard shortcuts to navigate the app more efficiently.
          </div>

          <div className={styles.shortcutsList}>
            {shortcuts.map((shortcut, index) => (
              <div key={index} className={styles.shortcutItem}>
                <kbd className={styles.key}>{shortcut.key}</kbd>
                <span className={styles.description}>{shortcut.description}</span>
              </div>
            ))}
          </div>

          <div className={styles.note}>
            <strong>Note:</strong> Shortcuts work when not typing in text fields. Press{' '}
            <kbd className={styles.key}>?</kbd> anytime to show this help.
          </div>
        </div>
      </div>
    </div>
  );
}
