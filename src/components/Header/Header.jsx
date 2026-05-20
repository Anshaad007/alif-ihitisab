// =============================================
// components/Header/Header.jsx
// =============================================

import { useEffect, useState } from 'react';
import PropTypes from 'prop-types';
import { useApp } from '../../contexts/AppContext';
import { getCurrentDates } from '../../utils/calculations';
import styles from './Header.module.css';

const HEADER_COLLAPSED_STORAGE_KEY = 'alif_header_collapsed';

export default function Header({ profile }) {
  const { t } = useApp();
  const [collapsed, setCollapsed] = useState(() => {
    try {
      const v = localStorage.getItem(HEADER_COLLAPSED_STORAGE_KEY);
      if (v === null) return true;
      return v === '1';
    } catch {
      return true;
    }
  });

  // Calculate dynamic data
  const dates = getCurrentDates();

  useEffect(() => {
    try {
      localStorage.setItem(HEADER_COLLAPSED_STORAGE_KEY, collapsed ? '1' : '0');
    } catch {
      // ignore
    }
  }, [collapsed]);

  return (
    <header className={`${styles.header} ${collapsed ? styles.collapsed : ''}`}>
      <div className={styles.decorRing} />
      <div className={styles.headerInner}>
        <button
          type="button"
          className={styles.compactToggle}
          onClick={() => setCollapsed(v => !v)}
          aria-expanded={!collapsed}
          aria-label={collapsed ? 'Expand header' : 'Collapse header'}
        >
          {collapsed ? '▾' : '▴'}
        </button>

        <div className={styles.bismillah}>بِسْمِ اللهِ الرَّحْمٰنِ الرَّحِيْمِ</div>

        {/* Date Display */}
        <div className={styles.dateDisplay}>
          <div className={styles.gregorianDate}>{dates.gregorian}</div>
        </div>

        <div className={styles.logoWrap}>
          <img src="/alif-logo.jpeg" alt="ALIF Logo" className={styles.logoIcon} />
          <div className={styles.titleGroup}>
            <div className={styles.schoolName}>ALIF Online Moral School</div>
            <div className={styles.schoolSub}>Ihtisab Tracker</div>
          </div>
        </div>

        <div className={styles.headerDivider} />

        <div className={styles.progressSection}>
          {/* User Welcome */}
          <div className={styles.leftSection}>
            {profile?.name ? (
              <div className={styles.studentBadge}>
                <span>👤</span>
                <span>
                  {t('welcome', 'Welcome')},{' '}
                  <span className={styles.studentName}>{profile.name}</span>
                </span>
                {profile.cls && (
                  <span>
                    {'·'}
                    {profile.cls}
                  </span>
                )}
              </div>
            ) : (
              <div className={styles.noProfile}>
                ⚙️ {t('setupProfile', 'Please set up your profile to begin')}
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}

Header.propTypes = {
  profile: PropTypes.object,
};
