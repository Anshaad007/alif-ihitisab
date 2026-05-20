// =============================================
// utils/notifications.js — Browser Notification Utilities
// =============================================

const REMINDER_STORAGE_KEY = 'alif_reminders';

// Notification permission states
export const NOTIFICATION_PERMISSION = {
  GRANTED: 'granted',
  DENIED: 'denied',
  DEFAULT: 'default',
};

// Request notification permission
export async function requestNotificationPermission() {
  if (!('Notification' in window)) {
    console.warn('This browser does not support notifications');
    return NOTIFICATION_PERMISSION.DENIED;
  }

  if (Notification.permission === NOTIFICATION_PERMISSION.GRANTED) {
    return NOTIFICATION_PERMISSION.GRANTED;
  }

  if (Notification.permission === NOTIFICATION_PERMISSION.DENIED) {
    return NOTIFICATION_PERMISSION.DENIED;
  }

  try {
    const permission = await Notification.requestPermission();
    return permission;
  } catch (error) {
    console.error('Error requesting notification permission:', error);
    return NOTIFICATION_PERMISSION.DENIED;
  }
}

// Get current notification permission
export function getNotificationPermission() {
  if (!('Notification' in window)) {
    return NOTIFICATION_PERMISSION.DENIED;
  }
  return Notification.permission;
}

// Show a notification
export function showNotification(title, options = {}) {
  console.log('[Notifications] showNotification called with title:', title);
  if (!('Notification' in window)) {
    console.error('[Notifications] Notification API not supported in this browser');
    return null;
  }

  const currentPermission = getNotificationPermission();
  console.log('[Notifications] Permission at showNotification:', currentPermission);
  if (currentPermission !== NOTIFICATION_PERMISSION.GRANTED) {
    console.warn('[Notifications] Permission not granted, cannot show notification');
    return null;
  }

  const defaultOptions = {
    icon: '/alif-logo.jpeg',
    badge: '/alif-logo.jpeg',
  };

  // Remove actions as they're only supported in service workers
  const { actions, ...safeOptions } = options;

  try {
    console.log('[Notifications] Creating Notification instance...');
    const notification = new Notification(title, { ...defaultOptions, ...safeOptions });
    console.log('[Notifications] Notification instance created:', notification);

    // Auto-close after 5 seconds unless it requires interaction
    if (!options.requireInteraction) {
      setTimeout(() => {
        notification.close();
      }, 5000);
    }

    return notification;
  } catch (error) {
    console.error('[Notifications] Error creating notification:', error);
    return null;
  }
}

// Reminder types
export const REMINDER_TYPES = {
  DAILY_TASK: 'daily_task',
  STREAK_PROTECTION: 'streak_protection',
  CUSTOM: 'custom',
};

// Global timeouts array to manage schedules
let activeTimeouts = [];

// Default reminder settings
export const DEFAULT_REMINDER_SETTINGS = {
  enabled: false,
  times: ['09:00', '20:00'], // Morning and evening reminders
  streakProtectionEnabled: true,
  streakProtectionHours: 24, // Hours before streak breaks
  lastReminderDate: null,
};

// Load reminder settings from localStorage
export function loadReminderSettings() {
  try {
    const stored = localStorage.getItem(REMINDER_STORAGE_KEY);
    return stored
      ? { ...DEFAULT_REMINDER_SETTINGS, ...JSON.parse(stored) }
      : DEFAULT_REMINDER_SETTINGS;
  } catch (error) {
    console.error('Error loading reminder settings:', error);
    return DEFAULT_REMINDER_SETTINGS;
  }
}

// Save reminder settings to localStorage
export function saveReminderSettings(settings) {
  try {
    localStorage.setItem(REMINDER_STORAGE_KEY, JSON.stringify(settings));
  } catch (error) {
    console.error('Error saving reminder settings:', error);
  }
}

// Schedule a notification at a specific time
export function scheduleNotification(title, body, scheduledTime) {
  const now = new Date();
  const [hours, minutes] = scheduledTime.split(':').map(Number);
  const scheduledDate = new Date(now);
  scheduledDate.setHours(hours, minutes, 0, 0);

  // If the time has already passed today, schedule for tomorrow
  if (scheduledDate <= now) {
    scheduledDate.setDate(scheduledDate.getDate() + 1);
  }

  const delay = scheduledDate.getTime() - now.getTime();

  // Schedule the notification
  const timeoutId = setTimeout(() => {
    showNotification(title, {
      body,
      tag: 'alif-scheduled-reminder',
      requireInteraction: true,
    });

    // Reschedule for the next day
    scheduleNotification(title, body, scheduledTime);
  }, delay);

  activeTimeouts.push(timeoutId);
  return scheduledDate;
}

// Cancel all scheduled notifications
export function cancelScheduledNotifications() {
  activeTimeouts.forEach(timeoutId => clearTimeout(timeoutId));
  activeTimeouts = [];
  console.log('Scheduled notifications cancelled');
}

// Check if user is at risk of breaking streak
export function checkStreakRisk(monthData, currentStreak, protectionHours = 24) {
  if (!monthData || currentStreak === 0) return false;

  const now = new Date();
  const lastActivityDate = getLastActivityDate(monthData);

  if (!lastActivityDate) return false;

  const hoursSinceLastActivity = (now - lastActivityDate) / (1000 * 60 * 60);
  return hoursSinceLastActivity >= protectionHours;
}

// Get the date of last activity
function getLastActivityDate(monthData) {
  const days = Object.keys(monthData)
    .map(Number)
    .sort((a, b) => b - a);

  for (const day of days) {
    const dayData = monthData[day];
    if (dayData) {
      // Handle both old format (array) and new format (object with tasks property)
      let tasks;
      if (Array.isArray(dayData)) {
        // Old format: data is directly an array
        tasks = dayData;
      } else if (dayData.tasks && Array.isArray(dayData.tasks)) {
        // New format: data is object with tasks property
        tasks = dayData.tasks;
      } else {
        // No valid task data
        tasks = [];
      }

      if (tasks.some(Boolean)) {
        // Assuming current month, create date for this day
        const now = new Date();
        return new Date(now.getFullYear(), now.getMonth(), day);
      }
    }
  }

  return null;
}

// Initialize reminder system
export async function initializeReminders(profile = null) {
  // First cancel any existing schedules to avoid duplicates
  cancelScheduledNotifications();

  const settings = loadReminderSettings();

  console.log('[Notifications] Settings loaded:', settings);

  if (!settings.enabled) {
    console.log('[Notifications] Reminders disabled in settings');
    return;
  }

  // Get current permission status
  const currentPermission = getNotificationPermission();
  console.log('[Notifications] Current permission status:', currentPermission);

  // If permission is not granted, we can't schedule
  if (currentPermission !== NOTIFICATION_PERMISSION.GRANTED) {
    console.warn('[Notifications] Permission not granted, cannot initialize reminders');
    // Optionally, request permission automatically
    const requested = await requestNotificationPermission();
    console.log('[Notifications] Requested permission result:', requested);
    if (requested !== NOTIFICATION_PERMISSION.GRANTED) return;
  }

  const userName = profile?.name || 'there';

  // Show an immediate test notification
  try {
    showNotification(`Assalamu Alaikum, ${userName} 🌙`, {
      body: 'Your daily Islamic habit tracker is ready! Stay consistent, earn rewards, and grow spiritually.',
      tag: 'alif-test',
      requireInteraction: true,
      icon: '/alif-logo.jpeg',
      badge: '/alif-logo.jpeg',
      vibrate: [200, 100, 200],
      actions: [
        {
          action: 'open-tasks',
          title: 'Open Tasks',
        },
        {
          action: 'dismiss',
          title: 'Dismiss',
        },
      ],
    });
    console.log('[Notifications] Enhanced test notification sent');
  } catch (e) {
    console.error('[Notifications] Failed to show test notification:', e);
  }

  // Schedule daily reminders
  settings.times.forEach(time => {
    scheduleNotification(
      `Assalamu Alaikum, ${userName} 🌙`,
      'Time to log your Islamic habits! Stay consistent and grow spiritually.',
      time
    );
  });

  console.log(
    '[Notifications] Reminders initialized with',
    settings.times.length,
    'schedules for times:',
    settings.times
  );
}

// Send streak protection notification
export function sendStreakProtectionNotification(currentStreak) {
  showNotification('Streak Protection Alert! 🔥', {
    body: `You’re about to break your ${currentStreak}-day streak! Complete your tasks today to keep it going.`,
    tag: 'alif-streak-protection',
    requireInteraction: true,
    icon: '/alif-logo.jpeg',
    badge: '/alif-logo.jpeg',
    vibrate: [200, 100, 200, 100, 200],
    actions: [
      {
        action: 'open-tasks',
        title: 'Complete Tasks',
      },
      {
        action: 'dismiss',
        title: 'Dismiss',
      },
    ],
  });
}
