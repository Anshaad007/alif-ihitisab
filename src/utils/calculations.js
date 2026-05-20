// =============================================
// utils/calculations.js — Core Logic
// =============================================

/** Days in a given "YYYY-MM" month string */
export function getDaysInMonth(monthStr) {
  if (!monthStr) return 30;
  const [y, m] = monthStr.split('-').map(Number);
  return new Date(y, m, 0).getDate();
}

/** Day-of-week (0=Sun) for the 1st of the month */
export function getFirstDayOfMonth(monthStr) {
  if (!monthStr) return 0;
  const [y, m] = monthStr.split('-').map(Number);
  return new Date(y, m - 1, 1).getDay();
}

/** Score & percentage for one day's task array */
export function calcDayScore(tasks) {
  if (!tasks || !tasks.length) return { score: 0, pct: 0 };
  const score = tasks.filter(Boolean).length;
  return { score, pct: Math.round((score / tasks.length) * 100) };
}

/** Prayer points calculation for one day */
export function calcPrayerScore(dayData) {
  if (!dayData) return { prayerScore: 0, prayerMax: 15, prayerPct: 0 };

  const prayers = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'];
  let totalPoints = 0;

  prayers.forEach(prayer => {
    const prayerData = dayData[`prayer_${prayer}`] || {};
    if (prayerData.jamaah) {
      totalPoints += 3; // Jamaah = 3 points
    } else if (prayerData.late) {
      totalPoints += 1; // Late = 1 point
    }
    // Not Prayed = 0 points
  });

  const maxPoints = 15; // 5 prayers * 3 points each
  const percentage = Math.round((totalPoints / maxPoints) * 100);

  return { prayerScore: totalPoints, prayerMax: maxPoints, prayerPct: percentage };
}

/** Letter grade from percentage */
export function getGrade(pct) {
  if (pct >= 90) return 'A+';
  if (pct >= 75) return 'A';
  if (pct >= 60) return 'B';
  if (pct >= 40) return 'C';
  return 'D';
}

/** Performance label from percentage */
export function getPerformance(pct) {
  if (pct >= 90) return 'Excellent';
  if (pct >= 75) return 'Good';
  if (pct >= 60) return 'Average';
  return 'Needs Improvement';
}

/** Combined performance remark based on tasks and prayers */
export function getCombinedRemark(taskPct, prayerPct) {
  // Handle null/undefined values
  if (taskPct === null || taskPct === undefined) return 'No Data';

  // Calculate combined performance
  const taskWeight = 0.6; // 60% weight for tasks
  const prayerWeight = 0.4; // 40% weight for prayers

  let combinedPct = taskPct * taskWeight;

  if (prayerPct !== null && prayerPct !== undefined) {
    combinedPct += prayerPct * prayerWeight;
  } else {
    // If no prayer data, reduce combined score slightly
    combinedPct *= 0.9;
  }

  // Generate detailed remarks
  if (combinedPct >= 90) {
    return 'Outstanding Performance';
  } else if (combinedPct >= 80) {
    return 'Excellent Work';
  } else if (combinedPct >= 70) {
    return 'Good Effort';
  } else if (combinedPct >= 60) {
    return 'Fair Performance';
  } else if (combinedPct >= 50) {
    return 'Needs More Focus';
  } else {
    return 'Requires Immediate Attention';
  }
}

/** Get detailed performance analysis */
export function getDetailedAnalysis(taskPct, prayerPct) {
  const taskPerf = getPerformance(taskPct);
  const prayerPerf =
    prayerPct !== null && prayerPct !== undefined ? getPerformance(prayerPct) : 'Not Tracked';

  const combinedRemark = getCombinedRemark(taskPct, prayerPct);

  return {
    task: taskPerf,
    prayer: prayerPerf,
    combined: combinedRemark,
    summary: `${taskPerf} tasks, ${prayerPerf.toLowerCase()} prayers`,
  };
}

/** Calendar cell colour class */
export function getCalendarColor(pct) {
  if (pct === null || pct === undefined) return 'empty';
  if (pct >= 80) return 'green';
  if (pct >= 60) return 'yellow';
  return 'red';
}

/** Progress bar variant */
export function getProgressVariant(pct) {
  if (pct >= 75) return 'success';
  if (pct >= 50) return 'warning';
  return 'danger';
}

/** Streak counts from monthData */
export function calcStreaks(monthData, totalDays) {
  let longest = 0,
    temp = 0;

  for (let d = 1; d <= totalDays; d++) {
    const t = monthData[d];
    if (t) {
      const { pct } = calcDayScore(t);
      if (pct >= 70) {
        temp++;
        if (temp > longest) longest = temp;
      } else temp = 0;
    } else {
      temp = 0;
    }
  }

  // Current streak from the last filled day backwards
  let lastFilled = 0;
  for (let d = totalDays; d >= 1; d--) {
    if (monthData[d]) {
      lastFilled = d;
      break;
    }
  }

  let current = 0;
  for (let d = lastFilled; d >= 1; d--) {
    const t = monthData[d];
    if (!t) break;
    // Handle both old format (array) and new format (object with tasks property)
    let tasks;
    if (Array.isArray(t)) {
      // Old format: data is directly an array
      tasks = t;
    } else if (t.tasks && Array.isArray(t.tasks)) {
      // New format: data is object with tasks property
      tasks = t.tasks;
    } else {
      // No valid task data
      tasks = [];
    }

    const { pct } = calcDayScore(tasks);
    if (pct >= 70) current++;
    else break;
  }

  return { current, longest };
}

/** Full monthly analytics */
export function calcMonthlyAnalytics(monthData, totalDays) {
  let totalYes = 0,
    totalNo = 0,
    daysWithData = 0;
  let bestDay = { d: 0, pct: -1 };
  let weakestDay = { d: 0, pct: 101 };

  // Determine total tasks from the first available day's data
  let totalTasksCount = 15;
  const firstDayKey = Object.keys(monthData)[0];
  if (firstDayKey && monthData[firstDayKey]) {
    let tasks;
    if (Array.isArray(monthData[firstDayKey])) {
      // Old format: data is directly an array
      tasks = monthData[firstDayKey];
    } else if (monthData[firstDayKey].tasks && Array.isArray(monthData[firstDayKey].tasks)) {
      // New format: data is object with tasks property
      tasks = monthData[firstDayKey].tasks;
    } else {
      tasks = [];
    }
    totalTasksCount = tasks.length;
  }

  const taskCounts = Array(totalTasksCount).fill(0);

  // Prayer analytics
  let totalPrayerPoints = 0;
  let totalPrayerDays = 0;
  let bestPrayerDay = { d: 0, prayerPct: -1 };
  let weakestPrayerDay = { d: 0, prayerPct: 101 };

  for (let d = 1; d <= totalDays; d++) {
    const t = monthData[d];
    if (!t) continue;
    daysWithData++;
    // Handle both old format (array) and new format (object with tasks property)
    let tasks;
    if (Array.isArray(t)) {
      // Old format: data is directly an array
      tasks = t;
    } else if (t.tasks && Array.isArray(t.tasks)) {
      // New format: data is object with tasks property
      tasks = t.tasks;
    } else {
      // No valid task data
      tasks = [];
    }

    const { score, pct } = calcDayScore(tasks);
    totalYes += score;
    totalNo += totalTasksCount - score;
    tasks.forEach((v, i) => {
      if (v === true) taskCounts[i]++;
    });

    // Calculate prayer points for this day
    const { prayerScore, prayerPct } = calcPrayerScore(t);
    totalPrayerPoints += prayerScore;
    totalPrayerDays++;

    // Track best and weakest prayer days
    if (prayerPct > bestPrayerDay.prayerPct) {
      bestPrayerDay = { d, prayerPct };
    }
    if (prayerPct < weakestPrayerDay.prayerPct) {
      weakestPrayerDay = { d, prayerPct };
    }

    // Track best and weakest task days
    if (pct > bestDay.pct) {
      bestDay = { d, pct };
    }
    if (pct < weakestDay.pct) {
      weakestDay = { d, pct };
    }
  }

  const maxPossible = daysWithData * totalTasksCount;
  const overallPct = maxPossible > 0 ? Math.round((totalYes / maxPossible) * 100) : 0;
  const strongestHabit = taskCounts.indexOf(Math.max(...taskCounts));
  const weakestHabit = taskCounts.indexOf(Math.min(...taskCounts));

  // Prayer analytics summary
  const prayerMaxPossible = totalPrayerDays * 15; // 5 prayers * 3 points each
  const prayerOverallPct =
    prayerMaxPossible > 0 ? Math.round((totalPrayerPoints / prayerMaxPossible) * 100) : 0;

  return {
    totalYes,
    totalNo,
    daysWithData,
    maxPossible,
    overallPct,
    bestDay,
    weakestDay,
    strongestHabit,
    weakestHabit,
    taskCounts,
    // Prayer analytics
    totalPrayerPoints,
    prayerMaxPossible,
    prayerOverallPct,
    prayerDays: totalPrayerDays,
    bestPrayerDay,
    weakestPrayerDay,
  };
}

/** Weekly averages for bar chart */
export function getWeeklyAverages(monthData, totalDays) {
  const weeks = [];
  for (let w = 0; w < Math.ceil(totalDays / 7); w++) {
    let sum = 0,
      cnt = 0;
    let prayerSum = 0,
      prayerCnt = 0;
    for (let d = w * 7 + 1; d <= Math.min((w + 1) * 7, totalDays); d++) {
      if (monthData[d]) {
        // Handle both old format (array) and new format (object with tasks property)
        let tasks;
        if (Array.isArray(monthData[d])) {
          // Old format: data is directly an array
          tasks = monthData[d];
        } else if (monthData[d].tasks && Array.isArray(monthData[d].tasks)) {
          // New format: data is object with tasks property
          tasks = monthData[d].tasks;
        } else {
          // No valid task data
          tasks = [];
        }

        const { pct } = calcDayScore(tasks);
        sum += pct;
        cnt++;

        const { prayerPct } = calcPrayerScore(monthData[d]);
        prayerSum += prayerPct;
        prayerCnt++;
      }
    }
    weeks.push({
      week: w + 1,
      avg: cnt ? Math.round(sum / cnt) : 0,
      prayerAvg: prayerCnt ? Math.round(prayerSum / prayerCnt) : 0,
    });
  }
  return weeks;
}

/** All daily percentages for line chart */
export function getDailyPercentages(monthData, totalDays) {
  const result = [];
  for (let d = 1; d <= totalDays; d++) {
    if (monthData[d]) {
      // Handle both old format (array) and new format (object with tasks property)
      let tasks;
      if (Array.isArray(monthData[d])) {
        // Old format: data is directly an array
        tasks = monthData[d];
      } else if (monthData[d].tasks && Array.isArray(monthData[d].tasks)) {
        // New format: data is object with tasks property
        tasks = monthData[d].tasks;
      } else {
        // No valid task data
        tasks = [];
      }

      const { pct } = calcDayScore(tasks);
      const { prayerPct } = calcPrayerScore(monthData[d]);
      result.push({ day: d, pct, prayerPct });
    }
  }
  return result;
}

/** Format month string to readable label */
export function formatMonthLabel(monthStr) {
  if (!monthStr) return '';
  const [y, m] = monthStr.split('-').map(Number);
  return new Date(y, m - 1, 1).toLocaleString('default', { month: 'long', year: 'numeric' });
}

/** Generate available month options (January 2026 to future months) */
export function getMonthOptions() {
  const options = [];
  [2026, 2027, 2028].forEach(year => {
    for (let m = 1; m <= 12; m++) {
      const value = `${year}-${String(m).padStart(2, '0')}`;
      const label = new Date(year, m - 1, 1).toLocaleString('default', {
        month: 'long',
        year: 'numeric',
      });
      options.push({ value, label });
    }
  });
  return options;
}

/** Get current Gregorian and Hijri date */
export function getCurrentDates() {
  const now = new Date();

  // Gregorian date
  const gregorian = now.toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  // Simple Hijri date approximation (to avoid API errors)
  const hijriMonths = [
    'Muharram',
    'Safar',
    "Rabi' al-Awwal",
    "Rabi' al-Thani",
    'Jumada al-Awwal',
    'Jumada al-Thani',
    'Rajab',
    "Sha'ban",
    'Ramadan',
    'Shawwal',
    "Dhu al-Qi'dah",
    'Dhu al-Hijjah',
  ];
  const hijriYear = now.getFullYear() - 579; // Rough approximation
  const hijriMonth = hijriMonths[(now.getMonth() + 1) % 12];
  const hijriDay = now.getDate();

  const hijri = `${hijriDay} ${hijriMonth} ${hijriYear} AH`;

  return { gregorian, hijri };
}

/** Get today's progress from month data */
export function getTodayProgress(monthData, _currentMonth) {
  if (!monthData) return { completed: 0, total: 0, percentage: 0 };

  const today = new Date().getDate();
  const todayData = monthData[today] || [];
  const total = todayData.length;

  if (total === 0) {
    return { completed: 0, total: 0, percentage: 0 };
  }

  const completed = todayData.filter(Boolean).length;
  const percentage = Math.round((completed / total) * 100);

  return { completed, total, percentage };
}

/** Get current streak from month data */
export function getCurrentStreak(monthData, _currentMonth) {
  if (!monthData) return 0;

  const today = new Date().getDate();
  let streak = 0;

  // Check backwards from today
  for (let day = today; day >= 1; day--) {
    const dayData = monthData[day];
    if (!dayData || dayData.length === 0) break;

    const completed = dayData.filter(Boolean).length;
    const total = dayData.length;
    const percentage = (completed / total) * 100;

    if (percentage >= 70) {
      // 70% threshold for streak
      streak++;
    } else {
      // If we found data but it's below threshold, streak breaks
      break;
    }
  }

  return streak;
}
