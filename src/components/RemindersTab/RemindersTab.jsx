// =============================================
// components/RemindersTab/RemindersTab.jsx
// =============================================

import { useState, useEffect } from 'react';
import styles from './RemindersTab.module.css';
import { Card, CardTitle, Button, Switch } from '../ui/UI';
import {
  requestNotificationPermission,
  getNotificationPermission,
  loadReminderSettings,
  saveReminderSettings,
  initializeReminders,
  cancelScheduledNotifications,
  NOTIFICATION_PERMISSION,
} from '../../utils/notifications';
import { useAppState } from '../../hooks/useAppState';

export default function RemindersTab() {
  const [settings, setSettings] = useState(null);
  const [permission, setPermission] = useState(NOTIFICATION_PERMISSION.DEFAULT);
  const [isInitializing, setIsInitializing] = useState(false);
  const { profile } = useAppState();

  useEffect(() => {
    const loadedSettings = loadReminderSettings();
    setSettings(loadedSettings);
    setPermission(getNotificationPermission());
  }, []);

  const handlePermissionRequest = async () => {
    const newPermission = await requestNotificationPermission();
    setPermission(newPermission);

    if (newPermission === NOTIFICATION_PERMISSION.GRANTED) {
      // Show a test notification
      const testNotification = new Notification('ALIF Notifications Enabled! 🌙', {
        body: 'You will now receive daily reminders for your Islamic tasks.',
        icon: '/icon-192.png',
        tag: 'alif-test-notification',
      });

      setTimeout(() => testNotification.close(), 3000);
    }
  };

  const updateSettings = updates => {
    const newSettings = { ...settings, ...updates };
    setSettings(newSettings);
    saveReminderSettings(newSettings);

    // Reinitialize reminders if enabled
    if (newSettings.enabled && permission === NOTIFICATION_PERMISSION.GRANTED) {
      cancelScheduledNotifications();
      initializeReminders(profile);
    }
  };

  const handleToggleReminders = async enabled => {
    if (enabled && permission !== NOTIFICATION_PERMISSION.GRANTED) {
      await handlePermissionRequest();
      if (permission !== NOTIFICATION_PERMISSION.GRANTED) {
        return; // Don't enable if permission denied
      }
    }

    updateSettings({ enabled });

    if (enabled) {
      setIsInitializing(true);
      await initializeReminders(profile);
      setIsInitializing(false);
    } else {
      cancelScheduledNotifications();
    }
  };

  const addReminderTime = () => {
    const newTime = '12:00';
    const newTimes = [...settings.times, newTime];
    updateSettings({ times: newTimes });
  };

  const removeReminderTime = index => {
    const newTimes = settings.times.filter((_, i) => i !== index);
    updateSettings({ times: newTimes });
  };

  const updateReminderTime = (index, newTime) => {
    const newTimes = [...settings.times];
    newTimes[index] = newTime;
    updateSettings({ times: newTimes });
  };

  if (!settings) return <div>Loading...</div>;

  return (
    <div className={styles.remindersTab}>
      {/* Notification Permission */}
      <Card className="animate-fade-up">
        <CardTitle>🔔 Browser Notifications</CardTitle>
        <div className={styles.permissionSection}>
          <div className={styles.permissionStatus}>
            <span className={styles.permissionLabel}>Permission Status:</span>
            <span className={`${styles.permissionBadge} ${styles[permission]}`}>
              {permission === NOTIFICATION_PERMISSION.GRANTED && '✅ Granted'}
              {permission === NOTIFICATION_PERMISSION.DENIED && '❌ Denied'}
              {permission === NOTIFICATION_PERMISSION.DEFAULT && '⏳ Not Asked'}
            </span>
          </div>

          {permission !== NOTIFICATION_PERMISSION.GRANTED && (
            <Button
              onClick={handlePermissionRequest}
              className={styles.permissionButton}
              variant="gold"
            >
              Allow Notifications
            </Button>
          )}

          {permission === NOTIFICATION_PERMISSION.DENIED && (
            <p className={styles.permissionHelp}>
              Notifications are blocked. Please enable them in your browser settings and refresh the
              page.
            </p>
          )}
        </div>
      </Card>

      {/* Daily Reminders */}
      <Card className="animate-fade-up stagger-1">
        <CardTitle>⏰ Daily Reminders</CardTitle>
        <div className={styles.reminderSection}>
          <div className={styles.toggleRow}>
            <label htmlFor="reminders-enabled" className={styles.toggleLabel}>
              Enable Daily Reminders
            </label>
            <Switch
              id="reminders-enabled"
              checked={settings.enabled}
              onChange={handleToggleReminders}
              disabled={permission !== NOTIFICATION_PERMISSION.GRANTED}
            />
          </div>

          {settings.enabled && (
            <>
              <div className={styles.timesSection}>
                <h4 className={styles.timesTitle}>Reminder Times</h4>
                {settings.times.map((time, index) => (
                  <div key={index} className={styles.timeRow}>
                    <input
                      type="time"
                      value={time}
                      onChange={e => updateReminderTime(index, e.target.value)}
                      className={styles.timeInput}
                    />
                    <Button
                      onClick={() => removeReminderTime(index)}
                      variant="danger"
                      size="small"
                      disabled={settings.times.length <= 1}
                    >
                      Remove
                    </Button>
                  </div>
                ))}

                <Button onClick={addReminderTime} variant="secondary" size="small">
                  + Add Time
                </Button>
              </div>

              {isInitializing && <p className={styles.initializing}>Setting up reminders...</p>}
            </>
          )}

          {!settings.enabled && permission === NOTIFICATION_PERMISSION.GRANTED && (
            <p className={styles.disabledNote}>
              Enable reminders to receive daily notifications at your chosen times.
            </p>
          )}
        </div>
      </Card>

      {/* Streak Protection */}
      <Card className="animate-fade-up stagger-2">
        <CardTitle>🔥 Streak Protection</CardTitle>
        <div className={styles.streakSection}>
          <div className={styles.toggleRow}>
            <label htmlFor="streak-protection" className={styles.toggleLabel}>
              Enable Streak Protection Alerts
            </label>
            <Switch
              id="streak-protection"
              checked={settings.streakProtectionEnabled}
              onChange={enabled => updateSettings({ streakProtectionEnabled: enabled })}
              disabled={permission !== NOTIFICATION_PERMISSION.GRANTED}
            />
          </div>

          {settings.streakProtectionEnabled && (
            <div className={styles.streakSettings}>
              <label htmlFor="streak-hours" className={styles.hoursLabel}>
                Alert when streak might break after:
              </label>
              <select
                id="streak-hours"
                value={settings.streakProtectionHours}
                onChange={e => updateSettings({ streakProtectionHours: Number(e.target.value) })}
                className={styles.hoursSelect}
              >
                <option value={12}>12 hours</option>
                <option value={24}>24 hours</option>
                <option value={36}>36 hours</option>
                <option value={48}>48 hours</option>
              </select>
            </div>
          )}

          <p className={styles.streakDescription}>
            Get notified when you're at risk of breaking your current streak so you can complete
            your tasks in time.
          </p>
        </div>
      </Card>

      {/* Test Notification */}
      {permission === NOTIFICATION_PERMISSION.GRANTED && (
        <Card className="animate-fade-up stagger-3">
          <CardTitle>🧪 Test Notifications</CardTitle>
          <p className={styles.testDescription}>
            Click below to send a test notification to verify everything is working.
          </p>
          <Button
            onClick={() => {
              const testNotification = new Notification('ALIF Test Notification 🧪', {
                body: 'This is a test notification. If you can see this, notifications are working!',
                icon: '/icon-192.png',
                tag: 'alif-test',
              });
              setTimeout(() => testNotification.close(), 4000);
            }}
            variant="secondary"
          >
            Send Test Notification
          </Button>
        </Card>
      )}
    </div>
  );
}
