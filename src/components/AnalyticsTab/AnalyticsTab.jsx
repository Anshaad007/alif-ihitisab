// =============================================
// components/AnalyticsTab/AnalyticsTab.jsx
// =============================================

import { useRef, useEffect, useMemo } from 'react';
import { Chart, registerables } from 'chart.js';
import { Card, CardTitle } from '../ui/UI';
import { TASKS } from '../../data/constants';
import {
  calcMonthlyAnalytics,
  calcStreaks,
  getWeeklyAverages,
  getDailyPercentages,
  getDaysInMonth,
  getPerformance,
  getGrade,
} from '../../utils/calculations';
import styles from './AnalyticsTab.module.css';

Chart.register(...registerables);

const CHART_COLORS = {
  primary: 'rgba(78,47,14,0.75)',
  primaryB: '#4e2f0e',
  green: 'rgba(61,110,72,0.75)',
  greenB: '#3a6e48',
  gold: 'rgba(212,168,48,0.75)',
  goldB: '#d4a830',
  red: 'rgba(155,44,44,0.7)',
};

function useChart(ref, config, deps) {
  const chartRef = useRef(null);
  useEffect(() => {
    if (!ref.current) return;
    chartRef.current?.destroy();
    chartRef.current = new Chart(ref.current, config);
    return () => chartRef.current?.destroy();
    // eslint-disable-next-line
  }, deps);
}

export default function AnalyticsTab({ profile, monthData }) {
  const days = getDaysInMonth(profile?.month);
  const analytics = useMemo(() => calcMonthlyAnalytics(monthData, days), [monthData, days]);
  const streaks = useMemo(() => calcStreaks(monthData, days), [monthData, days]);
  const weekly = useMemo(() => getWeeklyAverages(monthData, days), [monthData, days]);
  const daily = useMemo(() => getDailyPercentages(monthData, days), [monthData, days]);

  const barRef = useRef();
  const lineRef = useRef();
  const pieRef = useRef();

  const chartFont = { family: 'Tajawal, sans-serif', size: 12, weight: '600' };

  useChart(
    barRef,
    {
      type: 'bar',
      data: {
        labels: weekly.map(w => `Week ${w.week}`),
        datasets: [
          {
            label: 'Tasks %',
            data: weekly.map(w => w.avg),
            backgroundColor: CHART_COLORS.primary,
            borderColor: CHART_COLORS.primaryB,
            borderWidth: 2,
            borderRadius: 8,
            borderSkipped: false,
          },
          {
            label: 'Prayer %',
            data: weekly.map(w => w.prayerAvg),
            backgroundColor: CHART_COLORS.green,
            borderColor: CHART_COLORS.greenB,
            borderWidth: 2,
            borderRadius: 8,
            borderSkipped: false,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: true, position: 'top', labels: { font: chartFont } },
          tooltip: { bodyFont: chartFont, titleFont: chartFont },
        },
        scales: {
          y: {
            min: 0,
            max: 100,
            ticks: { callback: v => v + '%', font: chartFont },
            grid: { color: 'rgba(176,128,80,0.1)' },
          },
          x: { grid: { display: false }, ticks: { font: chartFont } },
        },
      },
    },
    [weekly]
  );

  useChart(
    lineRef,
    {
      type: 'line',
      data: {
        labels: daily.map(d => `D${d.day}`),
        datasets: [
          {
            label: 'Tasks %',
            data: daily.map(d => d.pct),
            borderColor: CHART_COLORS.primaryB,
            backgroundColor: 'rgba(78,47,14,0.06)',
            tension: 0.4,
            pointBackgroundColor: CHART_COLORS.goldB,
            pointBorderColor: '#fff',
            pointBorderWidth: 2,
            pointRadius: 5,
            fill: true,
          },
          {
            label: 'Prayer %',
            data: daily.map(d => d.prayerPct),
            borderColor: CHART_COLORS.greenB,
            backgroundColor: 'rgba(61,110,72,0.06)',
            tension: 0.4,
            pointBackgroundColor: CHART_COLORS.greenB,
            pointBorderColor: '#fff',
            pointBorderWidth: 2,
            pointRadius: 5,
            fill: true,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: true, position: 'top', labels: { font: chartFont } },
          tooltip: { bodyFont: chartFont, titleFont: chartFont },
        },
        scales: {
          y: {
            min: 0,
            max: 100,
            ticks: { callback: v => v + '%', font: chartFont },
            grid: { color: 'rgba(176,128,80,0.1)' },
          },
          x: { grid: { display: false }, ticks: { font: chartFont } },
        },
      },
    },
    [daily]
  );

  useChart(
    pieRef,
    {
      type: 'doughnut',
      data: {
        labels: ['Completed', 'Missed'],
        datasets: [
          {
            data: [analytics.totalYes, analytics.totalNo],
            backgroundColor: [CHART_COLORS.green, CHART_COLORS.red],
            borderColor: ['#fff', '#fff'],
            borderWidth: 3,
            hoverOffset: 8,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: '68%',
        plugins: {
          legend: {
            position: 'bottom',
            labels: { font: chartFont, padding: 16, usePointStyle: true },
          },
          tooltip: { bodyFont: chartFont, titleFont: chartFont },
        },
      },
    },
    [analytics.totalYes, analytics.totalNo]
  );

  const {
    totalYes,
    overallPct,
    bestDay,
    strongestHabit,
    weakestHabit,
    prayerOverallPct,
    totalPrayerPoints,
    bestPrayerDay,
    weakestDay,
  } = analytics;

  return (
    <div>
      {/* Top stats */}
      <div className={styles.statsGrid}>
        {[
          {
            value: `${overallPct}%`,
            label: 'Tasks',
            color: overallPct >= 75 ? 'var(--forest-600)' : 'var(--gold-500)',
          },
          {
            value: `${prayerOverallPct}%`,
            label: 'Prayers',
            color: prayerOverallPct >= 75 ? 'var(--forest-600)' : 'var(--gold-500)',
          },
          { value: totalYes, label: 'Total Yes', color: 'var(--forest-600)' },
          { value: totalPrayerPoints, label: 'Prayer Points', color: 'var(--forest-600)' },
          { value: getGrade(overallPct), label: 'Grade' },
        ].map((s, i) => (
          <div key={i} className={`${styles.statCard} animate-fade-up stagger-${i + 1}`}>
            <div className={styles.statVal} style={s.color ? { color: s.color } : {}}>
              {s.value}
            </div>
            <div className={styles.statLbl}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* Streaks */}
      <div className={`${styles.streakRow} animate-fade-up stagger-2`}>
        <div className={`${styles.streakCard} ${styles.streakCardDark}`}>
          <div className={styles.streakFire}>🔥</div>
          <div className={styles.streakNum}>{streaks.current}</div>
          <div className={styles.streakLabel}>Current Streak</div>
          <div className={styles.streakSub}>days at 70%+</div>
        </div>
        <div className={`${styles.streakCard} ${styles.streakCardGold}`}>
          <div className={styles.streakFire}>🏆</div>
          <div className={styles.streakNum}>{streaks.longest}</div>
          <div className={styles.streakLabel}>Longest Streak</div>
          <div className={styles.streakSub}>personal best</div>
        </div>
      </div>

      {/* Charts */}
      <Card className="animate-fade-up stagger-3">
        <CardTitle icon="📊">Weekly Performance</CardTitle>
        <div className={styles.chartWrap}>
          <canvas ref={barRef} />
        </div>
      </Card>

      <Card className="animate-fade-up stagger-3">
        <CardTitle icon="📈">Daily Progress Trend</CardTitle>
        <div className={styles.chartWrap}>
          <canvas ref={lineRef} />
        </div>
      </Card>

      <div className={styles.chartRow}>
        <Card className="animate-fade-up stagger-4" style={{ flex: 1 }}>
          <CardTitle icon="🥧">Task Completion</CardTitle>
          <div className={styles.chartPie}>
            <canvas ref={pieRef} />
          </div>
        </Card>

        <Card className="animate-fade-up stagger-4" style={{ flex: 1 }}>
          <CardTitle icon="💡">Key Insights</CardTitle>
          <div className={styles.insightList}>
            <div className={styles.insight}>
              <span className={styles.insightIcon}>🌟</span>
              <div>
                <div className={styles.insightLabel}>Best Day</div>
                <div className={styles.insightVal}>
                  Day {bestDay.d || '—'} ({bestDay.pct >= 0 && bestDay.d ? `${bestDay.pct}%` : '—'})
                </div>
              </div>
            </div>
            <div className={styles.insight}>
              <span className={styles.insightIcon}>�</span>
              <div>
                <div className={styles.insightLabel}>Best Prayer Day</div>
                <div className={styles.insightVal}>
                  Day {bestPrayerDay.d || '—'} (
                  {bestPrayerDay.prayerPct >= 0 && bestPrayerDay.d
                    ? `${bestPrayerDay.prayerPct}%`
                    : '—'}
                  )
                </div>
              </div>
            </div>
            <div className={styles.insight}>
              <span className={styles.insightIcon}>�📉</span>
              <div>
                <div className={styles.insightLabel}>Needs Work</div>
                <div className={styles.insightVal}>Day {weakestDay.d || '—'}</div>
              </div>
            </div>
            <div className={styles.insight}>
              <span className={styles.insightIcon}>💪</span>
              <div>
                <div className={styles.insightLabel}>Strongest Habit</div>
                <div className={styles.insightVal} style={{ fontSize: 11 }}>
                  {TASKS[strongestHabit]?.text?.substring(0, 42)}…
                </div>
              </div>
            </div>
            <div className={styles.insight}>
              <span className={styles.insightIcon}>⚠️</span>
              <div>
                <div className={styles.insightLabel}>Weakest Habit</div>
                <div className={styles.insightVal} style={{ fontSize: 11 }}>
                  {TASKS[weakestHabit]?.text?.substring(0, 42)}…
                </div>
              </div>
            </div>
            <div className={styles.insight}>
              <span className={styles.insightIcon}>📋</span>
              <div>
                <div className={styles.insightLabel}>Performance</div>
                <div className={styles.insightVal}>{getPerformance(overallPct)}</div>
              </div>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
