// =============================================
// hooks/useAppState.js — Central State
// =============================================

import { useState, useEffect, useCallback, useMemo } from 'react';
import {
  loadProfile,
  saveProfile as persistProfile,
  loadMonthData,
  saveDayTasks,
  loadAppData,
} from '../utils/storage.js';
import { getDaysInMonth } from '../utils/calculations';
import { QUOTES, TASKS } from '../data/constants';
import { hasPin, setPin, removePin, verifyPinInput } from '../utils/storage.js';
import {
  checkStreakRisk,
  sendStreakProtectionNotification,
  loadReminderSettings,
} from '../utils/notifications';
import { calcStreaks } from '../utils/calculations';

export function useAppState() {
  const [profile, setProfile] = useState(null);
  const [monthData, setMonthData] = useState({});
  const [ready, setReady] = useState(false);

  // Boot
  useEffect(() => {
    const p = loadProfile();
    setProfile(p);
    if (p?.month) setMonthData(loadMonthData(p.month));
    setReady(true);
  }, []);

  // Reload month data when profile.month changes
  useEffect(() => {
    if (profile?.month) setMonthData(loadMonthData(profile.month));
  }, [profile?.month]);

  // Streak protection monitoring
  useEffect(() => {
    if (!profile?.month || !monthData) return;

    const reminderSettings = loadReminderSettings();
    if (!reminderSettings.streakProtectionEnabled) return;

    const checkStreak = () => {
      const { current } = calcStreaks(monthData, getDaysInMonth(profile.month));

      if (current > 0) {
        const atRisk = checkStreakRisk(monthData, current, reminderSettings.streakProtectionHours);
        if (atRisk) {
          sendStreakProtectionNotification(current);
        }
      }
    };

    // Check immediately and then every hour
    checkStreak();
    const interval = setInterval(checkStreak, 60 * 60 * 1000); // Check every hour

    return () => clearInterval(interval);
  }, [profile?.month, monthData]);

  // Month auto-advance checking
  useEffect(() => {
    if (!profile?.autoAdvance || !profile?.month || !profile?.startDate) return;

    const checkMonthAdvance = () => {
      const now = new Date();
      const profileMonth = new Date(profile.month + '-01'); // Convert YYYY-MM to Date
      const currentMonth = new Date(now.getFullYear(), now.getMonth(), 1);

      // Check if current month is after profile month
      if (currentMonth > profileMonth) {
        // Advance to current month
        const newMonth = now.toISOString().slice(0, 7); // YYYY-MM format
        const updatedProfile = { ...profile, month: newMonth };
        setProfile(updatedProfile);
        persistProfile(updatedProfile);
        setMonthData(loadMonthData(newMonth));
      }
    };

    // Check on mount and then daily
    checkMonthAdvance();
    const interval = setInterval(checkMonthAdvance, 24 * 60 * 60 * 1000); // Check daily

    return () => clearInterval(interval);
  }, [profile?.month, profile?.autoAdvance, profile?.startDate]);

  const saveProfile = useCallback(p => {
    setProfile(p);
    persistProfile(p);
    if (p.month) setMonthData(loadMonthData(p.month));
  }, []);

  const toggleTask = useCallback(
    (day, taskIndex, value) => {
      setMonthData(prev => {
        const currentDayData = prev[day] || {};
        const appData = loadAppData();
        const customTasks = appData.customTasks || [];
        const totalTaskCount = TASKS.length + customTasks.length;

        // Handle prayer data (objects) vs regular task data (boolean)
        if (typeof taskIndex === 'string' && taskIndex.startsWith('prayer_')) {
          // This is prayer data, merge with existing data
          const existingTaskArray = Array.isArray(currentDayData)
            ? [...currentDayData]
            : Array.isArray(currentDayData.tasks)
              ? [...currentDayData.tasks]
              : Array(totalTaskCount).fill(false);

          // Extract existing prayer data
          const existingPrayerData = {};
          Object.keys(currentDayData).forEach(key => {
            if (key.startsWith('prayer_')) {
              existingPrayerData[key] = currentDayData[key];
            }
          });

          // Update prayer data
          existingPrayerData[taskIndex] = value;

          // Create merged data structure
          const mergedData = {
            tasks: existingTaskArray,
            ...existingPrayerData,
          };

          const next = { ...prev, [day]: mergedData };
          if (profile?.month) saveDayTasks(profile.month, day, mergedData);
          return next;
        } else {
          // This is regular task data, merge with existing prayer data
          const existingTaskArray = Array.isArray(currentDayData)
            ? [...currentDayData]
            : Array.isArray(currentDayData.tasks)
              ? [...currentDayData.tasks]
              : Array(totalTaskCount).fill(false);

          // Extract existing prayer data
          const existingPrayerData = {};
          Object.keys(currentDayData).forEach(key => {
            if (key.startsWith('prayer_')) {
              existingPrayerData[key] = currentDayData[key];
            }
          });

          // Update task data
          existingTaskArray[taskIndex] = value;

          // Create merged data structure
          const mergedData = {
            tasks: existingTaskArray,
            ...existingPrayerData,
          };

          const next = { ...prev, [day]: mergedData };
          if (profile?.month) saveDayTasks(profile.month, day, mergedData);
          return next;
        }
      });
    },
    [profile?.month]
  );

  const days = useMemo(() => getDaysInMonth(profile?.month), [profile?.month]);

  return { profile, saveProfile, monthData, toggleTask, days, ready, currentMonth: profile?.month };
}

// =============================================
// hooks/useQuote.js — Random daily quote
// =============================================

function getDailyQuote() {
  if (!QUOTES.length) return { text: '', source: '' };

  const dayKey = new Date().toISOString().slice(0, 10);
  let hash = 0;
  for (let i = 0; i < dayKey.length; i++) {
    hash = (hash * 31 + dayKey.charCodeAt(i)) >>> 0;
  }
  const idx = hash % QUOTES.length;
  return QUOTES[idx];
}

export function useDailyQuote() {
  const [quote, setQuote] = useState(getDailyQuote);

  const refreshQuote = useCallback(() => {
    if (!QUOTES.length) return;
    setQuote(prev => {
      if (QUOTES.length === 1) return QUOTES[0];
      let idx = Math.floor(Math.random() * QUOTES.length);
      let next = QUOTES[idx];
      let attempts = 0;
      while (next.text === prev.text && attempts < 10) {
        idx = Math.floor(Math.random() * QUOTES.length);
        next = QUOTES[idx];
        attempts += 1;
      }
      return next;
    });
  }, []);

  useEffect(() => {
    const updateQuote = () => {
      const newQuote = getDailyQuote();
      setQuote(prev =>
        prev.text === newQuote.text && prev.source === newQuote.source ? prev : newQuote
      );
    };

    const intervalId = setInterval(updateQuote, 60 * 1000);
    return () => clearInterval(intervalId);
  }, []);

  return { quote, refreshQuote };
}

// =============================================
// hooks/usePin.js — PIN lock logic
// =============================================

export function usePinLock() {
  const [locked, setLocked] = useState(hasPin);

  const unlock = useCallback(async attempt => {
    const isValid = await verifyPinInput(attempt);
    if (isValid) {
      setLocked(false);
      return true;
    }
    return false;
  }, []);

  const enablePin = useCallback(async pin => {
    await setPin(pin);
  }, []);
  const disablePin = useCallback(() => {
    removePin();
  }, []);

  return { locked, unlock, enablePin, disablePin, pinEnabled: hasPin() };
}
