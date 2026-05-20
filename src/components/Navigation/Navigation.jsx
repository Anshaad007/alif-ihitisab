// =============================================
// components/Navigation/Navigation.jsx
// =============================================

import { useApp } from '../../contexts/AppContext';
import styles from './Navigation.module.css';

const TABS = [
  { id: 'daily', icon: '📝', labelKey: 'daily' },
  { id: 'calendar', icon: '📅', labelKey: 'calendar' },
  { id: 'analytics', icon: '📊', labelKey: 'analytics' },
  { id: 'badges', icon: '🏅', labelKey: 'badges' },
  { id: 'reminders', icon: '🔔', labelKey: 'reminders' },
  { id: 'report', icon: '📋', labelKey: 'report' },
  { id: 'setup', icon: '⚙️', labelKey: 'setup' },
];

export default function Navigation({ active, setActive }) {
  const { t } = useApp();

  const onKeyDown = e => {
    const idx = TABS.findIndex(x => x.id === active);
    if (idx < 0) return;

    if (e.key === 'ArrowRight') {
      e.preventDefault();
      const next = TABS[(idx + 1) % TABS.length];
      setActive(next.id);
      return;
    }
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      const prev = TABS[(idx - 1 + TABS.length) % TABS.length];
      setActive(prev.id);
      return;
    }
    if (e.key === 'Home') {
      e.preventDefault();
      setActive(TABS[0].id);
      return;
    }
    if (e.key === 'End') {
      e.preventDefault();
      setActive(TABS[TABS.length - 1].id);
    }
  };

  return (
    <nav
      className={styles.nav}
      role="tablist"
      aria-label={t('mainNavigation', 'Main navigation')}
      onKeyDown={onKeyDown}
    >
      {TABS.map(tab => (
        <button
          key={tab.id}
          className={`${styles.tab} ${active === tab.id ? styles.active : ''}`}
          onClick={() => setActive(tab.id)}
          role="tab"
          aria-selected={active === tab.id}
          aria-controls={`tabpanel-${tab.id}`}
          id={`tab-${tab.id}`}
          aria-label={t(tab.labelKey)}
        >
          <span className={styles.tabIcon} aria-hidden="true">
            {tab.icon}
          </span>
          <span className={styles.tabLabel}>{t(tab.labelKey)}</span>
        </button>
      ))}
    </nav>
  );
}
