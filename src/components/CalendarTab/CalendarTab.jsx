// =============================================
// components/CalendarTab/CalendarTab.jsx
// =============================================

import { useMemo, useState, useEffect } from 'react';
import { Card, CardTitle } from '../ui/UI';
import {
  calcDayScore,
  getDaysInMonth,
  getFirstDayOfMonth,
  getCalendarColor,
  formatMonthLabel,
} from '../../utils/calculations';
import styles from './CalendarTab.module.css';

export default function CalendarTab({ profile, monthData }) {
  const [todayHijri, setTodayHijri] = useState(null);

  const fetchTodayHijri = async () => {
    try {
      const url = 'https://api.aladhan.com/v1/currentDate?adjustment=1';
      const res = await fetch(url);
      const data = await res.json();
      if (data?.data?.hijri) {
        const {
          day: d,
          month: { ar: arM },
          year: y,
          weekday: { ar: arW },
        } = data.data.hijri;
        // Show Arabic month name for authenticity
        setTodayHijri(`${arW}، ${d} ${arM} ${y} هـ`);
      }
    } catch (e) {
      console.error('Failed to fetch Hijri date', e);
    }
  };

  useEffect(() => {
    fetchTodayHijri();
    const msUntilMidnight = new Date().setHours(24, 0, 0, 0) - Date.now();
    const dailyTimer = setTimeout(() => {
      fetchTodayHijri();
      setInterval(fetchTodayHijri, 24 * 60 * 60 * 1000);
    }, msUntilMidnight);
    return () => clearTimeout(dailyTimer);
  }, []);

  const days = getDaysInMonth(profile?.month);
  const firstDay = getFirstDayOfMonth(profile?.month);
  const monthLabel = formatMonthLabel(profile?.month);

  const cells = useMemo(() => {
    const arr = [];
    for (let i = 0; i < firstDay; i++) arr.push(null);
    for (let d = 1; d <= days; d++) arr.push(d);
    return arr;
  }, [days, firstDay]);

  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  return (
    <div>
      <Card className="animate-fade-up">
        <CardTitle icon="📅">Calendar — {monthLabel}</CardTitle>
        {todayHijri && (
          <div
            style={{
              fontSize: 14,
              color: 'var(--tan-500)',
              marginTop: -8,
              marginBottom: 12,
              textAlign: 'center',
            }}
          >
            Today (Hijri): <b>{todayHijri}</b>
          </div>
        )}

        {/* Legend */}
        <div className={styles.legend}>
          <div className={styles.legendItem}>
            <span className={`${styles.dot} ${styles.dotGreen}`} />
            <span>80%+ Excellent</span>
          </div>
          <div className={styles.legendItem}>
            <span className={`${styles.dot} ${styles.dotYellow}`} />
            <span>60–79% Good</span>
          </div>
          <div className={styles.legendItem}>
            <span className={`${styles.dot} ${styles.dotRed}`} />
            <span>Below 60%</span>
          </div>
          <div className={styles.legendItem}>
            <span className={`${styles.dot} ${styles.dotGray}`} />
            <span>No data</span>
          </div>
        </div>

        {/* Calendar grid */}
        <div className={styles.calGrid}>
          {dayNames.map(d => (
            <div key={d} className={styles.calHeader}>
              {d}
            </div>
          ))}
          {cells.map((d, i) => {
            if (!d) return <div key={`e${i}`} />;
            const dayData = monthData[d];
            const tasks = dayData?.tasks && Array.isArray(dayData.tasks) ? dayData.tasks : dayData;
            const { pct } = tasks ? calcDayScore(tasks) : { pct: null };
            const color = tasks ? getCalendarColor(pct) : 'gray';

            return (
              <div
                key={d}
                className={`${styles.calCell} ${styles[`cell${color.charAt(0).toUpperCase() + color.slice(1)}`]}`}
              >
                <span className={styles.cellDay}>{d}</span>
                {tasks && <span className={styles.cellPct}>{pct}%</span>}
              </div>
            );
          })}
        </div>
      </Card>

      {/* Monthly overview table */}
      <Card className="animate-fade-up stagger-1">
        <CardTitle icon="📊">Week-by-Week Overview</CardTitle>
        <div className={styles.weekTable}>
          {[1, 2, 3, 4, 5].map(w => {
            const wDays = [];
            for (let d = (w - 1) * 7 + 1; d <= Math.min(w * 7, days); d++) wDays.push(d);
            if (!wDays.length) return null;
            const filled = wDays.filter(d => monthData[d]);
            const avg = filled.length
              ? Math.round(
                  filled.reduce((s, d) => {
                    const dayData = monthData[d];
                    const tasks =
                      dayData?.tasks && Array.isArray(dayData.tasks) ? dayData.tasks : dayData;
                    return s + calcDayScore(tasks).pct;
                  }, 0) / filled.length
                )
              : 0;
            return (
              <div key={w} className={styles.weekRow}>
                <div className={styles.weekLabel}>Week {w}</div>
                <div className={styles.weekBar}>
                  <div
                    className={`${styles.weekFill} ${
                      avg >= 75 ? styles.fillGreen : avg >= 50 ? styles.fillYellow : styles.fillRed
                    }`}
                    style={{ width: `${avg}%` }}
                  />
                </div>
                <div className={styles.weekPct}>{filled.length ? `${avg}%` : '—'}</div>
              </div>
            );
          })}
        </div>
      </Card>
    </div>
  );
}
