// =============================================
// components/BadgesTab/BadgesTab.jsx
// =============================================

import { useMemo } from 'react';
import PropTypes from 'prop-types';
import { Card, CardTitle } from '../ui/UI';
import { BADGES } from '../../data/constants';
import { useApp } from '../../contexts/AppContext';
import styles from './BadgesTab.module.css';

export default function BadgesTab({ monthData, days }) {
  const { t } = useApp();

  const earned = useMemo(() => {
    const result = {};
    BADGES.forEach(b => {
      try {
        result[b.id] = b.check(monthData, days);
      } catch (error) {
        console.error(`Error checking badge ${b.id}:`, error);
        result[b.id] = false;
      }
    });
    return result;
  }, [monthData, days]);

  const progress = useMemo(() => {
    const result = {};
    BADGES.forEach(b => {
      try {
        result[b.id] = b.progress ? b.progress(monthData, days) : earned[b.id] ? 100 : 0;
      } catch (error) {
        console.error(`Error calculating progress for badge ${b.id}:`, error);
        result[b.id] = 0;
      }
    });
    return result;
  }, [monthData, days, earned]);

  const earnedCount = Object.values(earned).filter(Boolean).length;

  return (
    <div>
      <Card className="animate-fade-up">
        <CardTitle icon="🏅">{t('badgesTitle', 'Achievement Badges')}</CardTitle>

        {/* Progress */}
        <div className={styles.progress}>
          <div className={styles.progressText}>
            <span>
              {earnedCount} / {BADGES.length} {t('earnedBadges', 'badges earned')}
            </span>
            <span>{Math.round((earnedCount / BADGES.length) * 100)}%</span>
          </div>
          <div className={styles.progressTrack}>
            <div
              className={styles.progressFill}
              style={{ width: `${(earnedCount / BADGES.length) * 100}%` }}
            />
          </div>
        </div>

        <div className={styles.badgeGrid}>
          {BADGES.map((badge, i) => {
            const isEarned = earned[badge.id];
            const badgeProgress = progress[badge.id];
            return (
              <div
                key={badge.id}
                className={`${styles.badge} ${isEarned ? styles.badgeEarned : styles.badgeLocked} animate-fade-up stagger-${(i % 5) + 1}`}
              >
                {isEarned && <div className={styles.earnedRibbon}>Earned!</div>}
                <div className={styles.badgeIcon}>{badge.icon}</div>
                <div className={styles.badgeName}>{badge.name}</div>
                <div className={styles.badgeDesc}>{badge.desc}</div>
                {/* Progress Bar */}
                <div className={styles.progressContainer}>
                  <div className={styles.progressBar}>
                    <div
                      className={`${styles.progressFill} ${isEarned ? styles.progressComplete : ''}`}
                      style={{ width: `${badgeProgress}%` }}
                    />
                  </div>
                  <div className={styles.progressText}>{badgeProgress}%</div>
                </div>
                <div className={styles.badgeStatus}>
                  {isEarned ? '✓ Unlocked' : `🔒 ${badgeProgress}%`}
                </div>
              </div>
            );
          })}
        </div>
      </Card>

      {/* Motivational note */}
      <div className={`${styles.motivCard} animate-fade-up stagger-3`}>
        <div className={styles.motivIcon}>🌱</div>
        <div className={styles.motivText}>
          Every day you fill in your Ihtisab is a step towards becoming a better Muslim. Keep going
          — Allah sees every effort!
        </div>
        <div className={styles.motivArabic}>
          اللَّهُمَّ أَعِنَّا عَلَى ذِكْرِكَ وَشُكْرِكَ وَحُسْنِ عِبَادَتِكَ
        </div>
      </div>
    </div>
  );
}

BadgesTab.propTypes = {
  monthData: PropTypes.object.isRequired,
  days: PropTypes.number.isRequired,
};
