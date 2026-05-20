// =============================================
// components/DailyTab/DailyTab.jsx
// =============================================

import { useState, useMemo, memo } from 'react';
import { Card, ProgressBar, Badge, Avatar, IconButton, ProgressRing, Alert } from '../ui/UI';
import { TASKS, CATEGORY_LABELS } from '../../data/constants';
import { calcStreaks, calcDayScore, calcPrayerScore } from '../../utils/calculations';
import { loadAppData } from '../../utils/storage';
import { useApp } from '../../contexts/AppContext';
import styles from './DailyTab.module.css';
import PropTypes from 'prop-types';

const DailyTab = memo(function DailyTabComponent({
  _profile,
  monthData,
  toggleTask,
  days,
  quote,
  refreshQuote,
}) {
  const today = Math.min(new Date().getDate(), days);
  const [selectedDay, setSelectedDay] = useState(today);
  const [showStreakPopup, setShowStreakPopup] = useState(false);
  const { t } = useApp();

  // Format current date for display
  const getCurrentDateDisplay = () => {
    const now = new Date();
    const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    return now.toLocaleDateString('en-US', options);
  };

  // Format day options with actual dates
  const getDayOptions = () => {
    const options = [];
    const currentDate = new Date();

    for (let i = 1; i <= days; i++) {
      const date = new Date(currentDate.getFullYear(), currentDate.getMonth(), i);
      const dateStr = date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
      });
      options.push({
        value: i,
        label: dateStr,
      });
    }
    return options;
  };

  // Load custom tasks from storage
  const allTasks = useMemo(() => {
    const appData = loadAppData();
    const customTasks = appData.customTasks || [];
    // Combine default tasks with custom tasks
    return [...TASKS, ...customTasks];
  }, []);

  const dayTasks = monthData[selectedDay] || {};
  const taskArray = dayTasks.tasks || [];
  const { score, pct } = calcDayScore(taskArray);
  const { prayerScore, prayerPct } = calcPrayerScore(dayTasks);

  // Calculate streaks
  const streaks = useMemo(() => calcStreaks(monthData, days), [monthData, days]);
  const { current, longest } = streaks;

  const handleToggle = (taskId, value) => {
    toggleTask(selectedDay, taskId, value === taskArray[taskId] ? null : value);
  };

  const handlePrayerToggle = (prayerKey, action) => {
    const prayerField = `prayer_${prayerKey}`;
    const currentPrayerData = dayTasks[prayerField] || {};

    // Create new prayer data object
    const newPrayerData = { ...currentPrayerData };

    // If clicking the same action that's already active, turn it off
    if (currentPrayerData[action]) {
      newPrayerData[action] = null;
    } else {
      // Turn off other actions and turn on this one
      newPrayerData.jamaah = null;
      newPrayerData.alone = null;
      newPrayerData.late = null;
      newPrayerData[action] = true;
    }

    // Update the prayer data
    const updatedDayTasks = { ...dayTasks };
    updatedDayTasks[prayerField] = newPrayerData;

    // Save the updated data
    toggleTask(selectedDay, prayerField, newPrayerData);
  };

  const handleGoogleTranslate = text => {
    // Get current language or default to Malayalam
    const currentLang = localStorage.getItem('alif-language') || 'ml';
    const targetLang = currentLang === 'ml' ? 'en' : 'ml';

    // Create Google Translate URL
    const googleTranslateUrl = `https://translate.google.com/?sl=en&tl=${targetLang}&text=${encodeURIComponent(
      text
    )}`;

    // Open in new tab
    window.open(googleTranslateUrl, '_blank', 'width=600,height=400');
  };

  const dayOptions = useMemo(() => getDayOptions(), [days]);

  const progressVariant = pct >= 75 ? 'success' : pct >= 50 ? 'warning' : 'danger';

  return (
    <div>
      {/* Daily Quote */}
      <div className={`${styles.quoteCard} animate-fade-up`}>
        <div className={styles.quoteText}>{quote.text}</div>
        <div className={styles.quoteSource}>— {quote.source}</div>
        <button
          className={styles.quoteRefreshBtn}
          onClick={refreshQuote}
          type="button"
          aria-label="Refresh quote"
        >
          ↻
        </button>
      </div>

      {/* Task Card */}
      <Card className="animate-fade-up stagger-1">
        {/* Day Picker + Score */}
        <div className={styles.dayBar}>
          <div className={styles.dayPickerSection}>
            <span className={styles.dayLabel}>📅 Date:</span>
            <select
              className={styles.daySelect}
              value={selectedDay}
              onChange={e => setSelectedDay(Number(e.target.value))}
            >
              {dayOptions.map(d => (
                <option key={d.value} value={d.value}>
                  {d.label}
                </option>
              ))}
            </select>
          </div>

          <div className={styles.currentDateDisplay}>
            <span className={styles.currentDateLabel}>📆 Today:</span>
            <span className={styles.currentDateValue}>{getCurrentDateDisplay()}</span>
          </div>

          <div
            className={styles.streakDisplay}
            onClick={() => setShowStreakPopup(true)}
            role="button"
            tabIndex="0"
            onKeyPress={e => e.key === 'Enter' && setShowStreakPopup(true)}
          >
            <span className={styles.streakIcon}>🔥</span>
            <span className={styles.streakNumber}>{current}</span>
            <span className={styles.streakLabel}>day streak!</span>
          </div>

          <div className={styles.scoreDisplay}>
            <span className={styles.scoreLabel}>Score:</span>
            <span className={styles.scoreValue}>
              {score}/{allTasks.length}
            </span>
            <span className={styles.scorePercent}>({pct}%)</span>
          </div>

          <ProgressBar variant={progressVariant} now={pct} className={styles.progressBar} />
        </div>

        {/* Task Grid */}
        <div className={styles.taskGrid}>
          {allTasks.map((task, index) => {
            const isYes = taskArray[task.id] === true;
            const isNo = taskArray[task.id] === false;
            const category = CATEGORY_LABELS[task.category] || {
              label: task.category,
              icon: task.icon || '📝',
            };

            return (
              <div
                key={task.id}
                className={styles.taskItem}
                role="group"
                aria-labelledby={`task-${task.id}-title`}
              >
                <div className={styles.taskHeader}>
                  <span className={styles.taskNum} aria-hidden="true">
                    {index + 1}
                  </span>
                  <span className={styles.taskIcon} aria-hidden="true">
                    {category.icon}
                  </span>
                  <span id={`task-${task.id}-title`} className={styles.taskTitle}>
                    {t(task.translationKey, task.text)}
                  </span>
                  <button
                    className={styles.translateBtn}
                    onClick={() => handleGoogleTranslate(task.text)}
                    title="Translate this task"
                    aria-label={`Translate task: ${t(task.translationKey, task.text)}`}
                  >
                    🌐
                  </button>
                </div>
                <div
                  className={styles.taskActions}
                  role="group"
                  aria-label="Task completion options"
                >
                  <button
                    className={`${styles.toggleBtn} ${styles.toggleYes} ${isYes ? styles.on : ''}`}
                    onClick={() => handleToggle(task.id, true)}
                    aria-pressed={isYes}
                    aria-describedby={`task-${task.id}-title`}
                  >
                    {t('yes')}
                  </button>
                  <button
                    className={`${styles.toggleBtn} ${styles.toggleNo} ${isNo ? styles.on : ''}`}
                    onClick={() => handleToggle(task.id, false)}
                    aria-pressed={isNo}
                    aria-describedby={`task-${task.id}-title`}
                  >
                    {t('no')}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </Card>

      {/* Prayer Chart */}
      <Card className="animate-fade-up stagger-2">
        <div className={styles.prayerChartHeader}>
          <span className={styles.prayerChartTitle}>🕌 Daily Prayer Chart</span>
          <span className={styles.prayerScoreDisplay}>
            {prayerScore}/15 ({prayerPct}%)
          </span>
        </div>
        <div className={styles.prayerGrid}>
          {[
            { name: 'Fajr', key: 'fajr' },
            { name: 'Dhuhr', key: 'dhuhr' },
            { name: 'Asr', key: 'asr' },
            { name: 'Maghrib', key: 'maghrib' },
            { name: 'Isha', key: 'isha' },
          ].map(prayer => {
            const prayerData = dayTasks[`prayer_${prayer.key}`] || {};
            const isJamaah = prayerData.jamaah === true;
            const isAlone = prayerData.alone === true;
            const isLate = prayerData.late === true;

            return (
              <div
                key={prayer.key}
                className={styles.prayerItem}
                role="group"
                aria-labelledby={`prayer-${prayer.key}-name`}
              >
                <div className={styles.prayerHeader}>
                  <span id={`prayer-${prayer.key}-name`} className={styles.prayerName}>
                    {prayer.name}
                  </span>
                  <button
                    className={styles.translateBtn}
                    onClick={() => handleGoogleTranslate(`${prayer.name} prayer`)}
                    title={`Translate ${prayer.name} prayer`}
                    aria-label={`Translate ${prayer.name} prayer`}
                  >
                    🌐
                  </button>
                </div>
                <div
                  className={styles.prayerActions}
                  role="radiogroup"
                  aria-labelledby={`prayer-${prayer.key}-name`}
                  aria-label={`${prayer.name} prayer status`}
                >
                  <button
                    className={`${styles.prayerBtn} ${styles.jamaahBtn} ${isJamaah ? styles.on : ''}`}
                    onClick={() => handlePrayerToggle(prayer.key, 'jamaah')}
                    aria-pressed={isJamaah}
                    aria-label={`${prayer.name} prayed with congregation`}
                  >
                    Jamaah
                  </button>
                  <button
                    className={`${styles.prayerBtn} ${styles.lateBtn} ${isLate ? styles.on : ''}`}
                    onClick={() => handlePrayerToggle(prayer.key, 'late')}
                    aria-pressed={isLate}
                    aria-label={`${prayer.name} prayed late`}
                  >
                    Alone
                  </button>
                  <button
                    className={`${styles.prayerBtn} ${styles.aloneBtn} ${isAlone ? styles.on : ''}`}
                    onClick={() => handlePrayerToggle(prayer.key, 'alone')}
                    aria-pressed={isAlone}
                    aria-label={`${prayer.name} prayed alone`}
                  >
                    Late
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </Card>

      {/* Streak Popup */}
      {showStreakPopup && (
        <div className={styles.streakPopupOverlay} onClick={() => setShowStreakPopup(false)}>
          <div className={styles.streakPopup} onClick={e => e.stopPropagation()}>
            <div className={styles.streakPopupHeader}>
              <span className={styles.streakPopupIcon}>🔥</span>
              <h3>Your Streak Stats</h3>
              <button
                className={styles.streakPopupClose}
                onClick={() => setShowStreakPopup(false)}
                type="button"
              >
                ✕
              </button>
            </div>
            <div className={styles.streakPopupContent}>
              <div className={styles.streakStat}>
                <span className={styles.streakStatLabel}>Current Streak</span>
                <span className={styles.streakStatValue}>{current} days</span>
              </div>
              <div className={styles.streakStat}>
                <span className={styles.streakStatLabel}>Longest Streak</span>
                <span className={styles.streakStatValue}>{longest} days</span>
              </div>
              <div className={styles.streakMessage}>
                {current === 0 && 'Start your streak today! Complete your tasks consistently.'}
                {current > 0 && current < 7 && `Great start! Keep going for a week!`}
                {current >= 7 && current < 30 && `Amazing! You're on fire! 🔥`}
                {current >= 30 && `Incredible! A month of consistency! 🌟`}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
});

DailyTab.propTypes = {
  _profile: PropTypes.object,
  monthData: PropTypes.object,
  toggleTask: PropTypes.func,
  days: PropTypes.number,
  quote: PropTypes.shape({
    text: PropTypes.string,
    source: PropTypes.string,
  }),
  refreshQuote: PropTypes.func,
};

export default DailyTab;
