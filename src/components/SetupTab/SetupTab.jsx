// =============================================
// components/SetupTab/SetupTab.jsx
// =============================================

import { useState, useEffect } from 'react';
import {
  Card,
  CardTitle,
  Button,
  FormInput,
  FormSelect,
  FormGroup,
  Grid,
  FlexRow,
  Ornament,
  Switch,
} from '../ui/UI';
import AccessibilitySettings from '../AccessibilitySettings/AccessibilitySettings';
import { getMonthOptions } from '../../utils/calculations';
import {
  hasPin,
  setPin,
  removePin,
  exportAllData,
  importAllData,
  resetAllData,
  saveAppData,
  loadAppData,
} from '../../utils/storage.js';
import styles from './SetupTab.module.css';

export default function SetupTab({ profile, onSave }) {
  console.log('hasPin function:', typeof hasPin, hasPin);
  const [form, setForm] = useState({
    name: profile?.name || '',
    cls: profile?.cls || '',
    roll: profile?.roll || '',
    month: profile?.month || '',
    autoAdvance: profile?.autoAdvance !== false, // Default to true
  });
  const [pin, setPinState] = useState('');
  const [pinActive, setPinActive] = useState(() => {
    try {
      return hasPin();
    } catch (error) {
      console.error('Error calling hasPin:', error);
      return false;
    }
  });
  const [saved, setSaved] = useState(false);

  const set = (k, v) => setForm(p => ({ ...p, [k]: v }));
  const months = getMonthOptions();

  // Auto-set current month and day when name is entered
  useEffect(() => {
    if (form.name.trim() && !form.month) {
      const now = new Date();
      const currentMonth = now.toISOString().slice(0, 7); // YYYY-MM format
      set('month', currentMonth);
    }
  }, [form.name, form.month]);

  const handleSave = () => {
    if (!form.name.trim()) {
      alert('Please enter the student name.');
      return;
    }
    if (!form.month) {
      alert('Please select a month.');
      return;
    }

    // Add start date and auto-advance settings
    const now = new Date();
    const profileData = {
      ...form,
      startDate: form.startDate || now.toISOString().slice(0, 10), // YYYY-MM-DD format
      autoAdvance: form.autoAdvance !== false, // Default to true
    };

    onSave(profileData);
    if (pin.length === 4) {
      setPin(pin);
      setPinActive(true);
    }
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  const handleExport = () => {
    const data = exportAllData();
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `alif_backup_${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImport = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    input.onchange = e => {
      const file = e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = ev => {
        try {
          const data = JSON.parse(ev.target.result);
          importAllData(data);
          window.location.reload();
        } catch {
          alert('Invalid backup file. Please use a valid ALIF JSON backup.');
        }
      };
      reader.readAsText(file);
    };
    input.click();
  };

  const handleImportTasks = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    input.onchange = e => {
      const file = e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = ev => {
        try {
          const data = JSON.parse(ev.target.result);

          // Validate the task import format
          if (!data.tasks || !Array.isArray(data.tasks)) {
            alert('Invalid task file. Please ensure the file contains a "tasks" array.');
            return;
          }

          // Validate each task structure
          const validTasks = data.tasks.filter(task => {
            return (
              task.id !== undefined &&
              task.text &&
              task.category &&
              task.icon &&
              task.translationKey
            );
          });

          if (validTasks.length === 0) {
            alert(
              'No valid tasks found in the file. Each task must have: id, text, category, icon, and translationKey.'
            );
            return;
          }

          // Load current data
          const appData = loadAppData();

          // Add or update tasks
          validTasks.forEach(task => {
            // Find if task already exists
            const existingIndex = appData.customTasks?.findIndex(t => t.id === task.id);

            if (existingIndex >= 0) {
              // Update existing task
              appData.customTasks[existingIndex] = task;
            } else {
              // Add new task
              if (!appData.customTasks) appData.customTasks = [];
              appData.customTasks.push(task);
            }
          });

          // Save updated data
          saveAppData(appData);

          alert(
            `Successfully imported ${validTasks.length} task(s) from ${data.teacherName || 'teacher'}!`
          );
          window.location.reload();
        } catch (error) {
          console.error('Import error:', error);
          alert("Invalid task file. Please ensure it's a valid JSON file with the correct format.");
        }
      };
      reader.readAsText(file);
    };
    input.click();
  };

  const handleReset = () => {
    if (
      !window.confirm(
        '⚠️ Reset ALL data? This cannot be undone.\n\nAll task data, journal entries, and settings will be permanently deleted.'
      )
    )
      return;
    resetAllData();
    window.location.reload();
  };

  const handleRemovePin = () => {
    removePin();
    setPinActive(false);
  };

  return (
    <div>
      {/* Profile */}
      <Card className="animate-fade-up">
        <CardTitle icon="👤">Student Profile</CardTitle>
        <Grid cols={2}>
          <FormInput
            label="Student Name"
            value={form.name}
            onChange={e => set('name', e.target.value)}
            placeholder="Full name"
          />
          <FormInput
            label="Class / Grade"
            value={form.cls}
            onChange={e => set('cls', e.target.value)}
            placeholder="e.g. Grade 5"
          />
          <FormInput
            label="Roll Number"
            value={form.roll}
            onChange={e => set('roll', e.target.value)}
            placeholder="Roll No."
          />
          <FormSelect label="Month" value={form.month} onChange={e => set('month', e.target.value)}>
            <option value="">Select month…</option>
            {months.map(m => (
              <option key={m.value} value={m.value}>
                {m.label}
              </option>
            ))}
          </FormSelect>
        </Grid>

        <div style={{ marginTop: 16 }}>
          <Switch
            id="auto-advance"
            label="Auto-advance to next month"
            description="Automatically move to the next month when the current month ends"
            checked={form.autoAdvance}
            onChange={checked => set('autoAdvance', checked)}
          />
        </div>

        <div style={{ marginTop: 20 }}>
          <Button variant="primary" size="lg" onClick={handleSave}>
            {saved ? '✓ Profile Saved!' : '💾 Save Profile'}
          </Button>
        </div>
      </Card>

      <Ornament />

      {/* PIN Lock */}
      <Card className="animate-fade-up stagger-1">
        <CardTitle icon="🔒">PIN Protection</CardTitle>
        {pinActive ? (
          <div>
            <div className={styles.pinActiveMsg}>
              <span className={styles.pinCheck}>✓</span>
              PIN protection is active. Your data is locked.
            </div>
            <Button variant="outline" onClick={handleRemovePin}>
              Remove PIN
            </Button>
          </div>
        ) : (
          <div>
            <p style={{ fontSize: 13, color: 'var(--tan-500)', marginBottom: 14, lineHeight: 1.6 }}>
              Set a 4-digit PIN to protect your tracker. The PIN will be required every time you
              open the app.
            </p>
            <FormGroup label="Set 4-digit PIN (optional)">
              <input
                type="password"
                maxLength={4}
                value={pin}
                onChange={e => setPinState(e.target.value.replace(/\D/g, ''))}
                placeholder="••••"
                className={styles.pinInput}
              />
            </FormGroup>
            <p style={{ fontSize: 12, color: 'var(--sand-400)', marginTop: 8 }}>
              Save your profile to activate the PIN.
            </p>
          </div>
        )}
      </Card>

      <Ornament />

      {/* Accessibility Settings */}
      <div className="animate-fade-up stagger-1">
        <AccessibilitySettings />
      </div>

      <Ornament />

      {/* Teacher Tasks Import */}
      <Card className="animate-fade-up stagger-2">
        <CardTitle icon="📚">Import Teacher Tasks</CardTitle>
        <p style={{ fontSize: 13, color: 'var(--tan-500)', marginBottom: 16, lineHeight: 1.6 }}>
          Import new tasks shared by your teacher. Your teacher will provide a JSON file with
          customized tasks for your class or assignments.
        </p>
        <FlexRow>
          <Button variant="success" onClick={handleImportTasks}>
            📥 Import Teacher Tasks
          </Button>
        </FlexRow>
        <div
          style={{
            marginTop: 12,
            padding: 12,
            background: 'var(--cream-50)',
            borderRadius: 8,
            border: '1px solid var(--cream-200)',
          }}
        >
          <p style={{ fontSize: 11, color: 'var(--sand-500)', margin: 0, lineHeight: 1.4 }}>
            <strong>📝 How to import:</strong>
            <br />
            1. Get the task JSON file from your teacher
            <br />
            2. Click "Import Teacher Tasks" above
            <br />
            3. Select the downloaded file
            <br />
            4. Tasks will be added to your daily checklist
          </p>
        </div>
      </Card>

      <Ornament />

      {/* Backup & Restore */}
      <Card className="animate-fade-up stagger-3">
        <CardTitle icon="💾">Backup & Restore</CardTitle>
        <p style={{ fontSize: 13, color: 'var(--tan-500)', marginBottom: 16, lineHeight: 1.6 }}>
          Export your data as a JSON file to back it up, or import a previous backup to restore your
          data.
        </p>
        <FlexRow>
          <Button variant="primary" onClick={handleExport}>
            📤 Export Backup
          </Button>
          <Button variant="outline" onClick={handleImport}>
            📥 Import Backup
          </Button>
          <Button variant="danger" onClick={handleReset}>
            🗑 Reset All Data
          </Button>
        </FlexRow>
      </Card>

      {/* About */}
      <div className={`${styles.aboutCard} animate-fade-up stagger-4`}>
        <div className={styles.aboutLogo}>🌙</div>
        <div className={styles.aboutTitle}>ALIF Online Moral School</div>
        <div className={styles.aboutSub}>Monthly Ihtisab Tracker v2.0</div>
        <Ornament />
        <div className={styles.aboutArabic}>
          وَأَحْسِنُوا ۛ إِنَّ اللَّهَ يُحِبُّ الْمُحْسِنِينَ
        </div>
        <div className={styles.aboutTrans}>
          "And do good; indeed, Allah loves the doers of good." — Quran 2:195
        </div>
      </div>
    </div>
  );
}
