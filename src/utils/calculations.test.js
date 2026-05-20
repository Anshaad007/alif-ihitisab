// =============================================
// utils/calculations.test.js — Unit Tests
// =============================================

import {
  getDaysInMonth,
  getFirstDayOfMonth,
  calcDayScore,
  getGrade,
  getPerformance,
  getCalendarColor,
  getProgressVariant,
  calcStreaks,
  calcMonthlyAnalytics,
} from './calculations';

describe('calculations', () => {
  describe('getDaysInMonth', () => {
    test('returns correct days for valid month', () => {
      expect(getDaysInMonth('2024-01')).toBe(31); // January
      expect(getDaysInMonth('2024-02')).toBe(29); // February leap year
      expect(getDaysInMonth('2023-02')).toBe(28); // February non-leap
      expect(getDaysInMonth('2024-04')).toBe(30); // April
    });

    test('returns 30 for invalid month', () => {
      expect(getDaysInMonth(null)).toBe(30);
      expect(getDaysInMonth('')).toBe(30);
    });
  });

  describe('getFirstDayOfMonth', () => {
    test('returns correct first day', () => {
      expect(getFirstDayOfMonth('2024-01')).toBe(1); // Monday
      expect(getFirstDayOfMonth('2024-03')).toBe(5); // Friday
    });

    test('returns 0 for invalid month', () => {
      expect(getFirstDayOfMonth(null)).toBe(0);
      expect(getFirstDayOfMonth('')).toBe(0);
    });
  });

  describe('calcDayScore', () => {
    test('calculates score correctly', () => {
      expect(calcDayScore([true, true, false, true, ...Array(11).fill(false)])).toEqual({
        score: 3,
        pct: 20,
      });
      expect(calcDayScore(Array(15).fill(true))).toEqual({ score: 15, pct: 100 });
      expect(calcDayScore(Array(15).fill(false))).toEqual({ score: 0, pct: 0 });
    });

    test('handles null/undefined tasks', () => {
      expect(calcDayScore(null)).toEqual({ score: 0, pct: 0 });
      expect(calcDayScore(undefined)).toEqual({ score: 0, pct: 0 });
      expect(calcDayScore([])).toEqual({ score: 0, pct: 0 });
    });
  });

  describe('getGrade', () => {
    test('returns correct grades', () => {
      expect(getGrade(95)).toBe('A+');
      expect(getGrade(85)).toBe('A');
      expect(getGrade(65)).toBe('B');
      expect(getGrade(45)).toBe('C');
      expect(getGrade(25)).toBe('D');
    });
  });

  describe('getPerformance', () => {
    test('returns correct performance labels', () => {
      expect(getPerformance(95)).toBe('Excellent');
      expect(getPerformance(80)).toBe('Good');
      expect(getPerformance(65)).toBe('Average');
      expect(getPerformance(35)).toBe('Needs Improvement');
    });
  });

  describe('getCalendarColor', () => {
    test('returns correct colors', () => {
      expect(getCalendarColor(85)).toBe('green');
      expect(getCalendarColor(70)).toBe('yellow');
      expect(getCalendarColor(50)).toBe('red');
      expect(getCalendarColor(null)).toBe('empty');
      expect(getCalendarColor(undefined)).toBe('empty');
    });
  });

  describe('getProgressVariant', () => {
    test('returns correct variants', () => {
      expect(getProgressVariant(80)).toBe('success');
      expect(getProgressVariant(60)).toBe('warning');
      expect(getProgressVariant(40)).toBe('danger');
    });
  });

  describe('calcStreaks', () => {
    test('calculates streaks correctly', () => {
      const monthData = {
        1: [
          true,
          true,
          true,
          true,
          true,
          true,
          true,
          true,
          true,
          true,
          true,
          true,
          true,
          true,
          true,
        ], // 100%
        2: [
          true,
          true,
          true,
          true,
          true,
          true,
          true,
          true,
          true,
          true,
          true,
          true,
          true,
          true,
          true,
        ], // 100%
        3: [
          false,
          false,
          false,
          false,
          false,
          false,
          false,
          false,
          false,
          false,
          false,
          false,
          false,
          false,
          false,
        ], // 0%
      };

      expect(calcStreaks(monthData, 31)).toEqual({ current: 0, longest: 2 });
    });

    test('handles empty data', () => {
      expect(calcStreaks({}, 31)).toEqual({ current: 0, longest: 0 });
    });
  });

  describe('calcMonthlyAnalytics', () => {
    test('calculates monthly stats', () => {
      const monthData = {
        1: Array(15).fill(true), // 15 yes
        2: Array(10).fill(true).concat(Array(5).fill(false)), // 10 yes
      };

      const analytics = calcMonthlyAnalytics(monthData, 31);
      expect(analytics.totalYes).toBe(25);
      expect(analytics.totalNo).toBe(5);
      expect(analytics.daysWithData).toBe(2);
    });
  });
});
