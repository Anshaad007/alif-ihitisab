// Simple hash function for PIN (not cryptographically secure, but better than plain text)
const hashPin = async pin => {
  const encoder = new TextEncoder();
  const data = encoder.encode(pin);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
};

const verifyPin = async (inputPin, storedHash) => {
  const inputHash = await hashPin(inputPin);
  return inputHash === storedHash;
};

const STORAGE_KEY = 'alif_ihtisab_v2';
const PIN_KEY = 'alif_pin_v2';
const VERSION_KEY = 'alif_version';

// Current data version
const CURRENT_VERSION = 2;

// Migration functions
const migrations = {
  1: data => {
    // Migration from v1 to v2: Add any necessary transformations
    return data;
  },
  // Add future migrations here
};

function migrateData(data, fromVersion) {
  let migratedData = data;
  for (let v = fromVersion + 1; v <= CURRENT_VERSION; v++) {
    if (migrations[v]) {
      migratedData = migrations[v](migratedData);
    }
  }
  return migratedData;
}

function getStoredVersion() {
  return parseInt(localStorage.getItem(VERSION_KEY) || '1', 10);
}

function setStoredVersion(version) {
  localStorage.setItem(VERSION_KEY, version.toString());
}

function performMigration() {
  const storedVersion = getStoredVersion();
  if (storedVersion < CURRENT_VERSION) {
    try {
      const data = loadAppData();
      const migratedData = migrateData(data, storedVersion);
      saveAppData(migratedData);
      setStoredVersion(CURRENT_VERSION);
      console.log(`Data migrated from v${storedVersion} to v${CURRENT_VERSION}`);
    } catch (error) {
      console.error('Data migration failed:', error);
      // Reset to clean state if migration fails
      resetAllData();
    }
  }
}

// Perform migration on module load
performMigration();

export function loadAppData() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

export function saveAppData(data) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch (e) {
    console.error('Storage write failed:', e);
  }
}

export function loadProfile() {
  const data = loadAppData();
  return data._profile || null;
}

export function saveProfile(profile) {
  const data = loadAppData();
  data._profile = profile;
  saveAppData(data);
}

export function loadMonthData(monthStr) {
  const data = loadAppData();
  return data[monthStr] || {};
}

export function saveMonthData(monthStr, monthData) {
  const data = loadAppData();
  data[monthStr] = monthData;
  saveAppData(data);
}

export function saveDayTasks(monthStr, day, tasks) {
  const data = loadAppData();
  if (!data[monthStr]) data[monthStr] = {};
  data[monthStr][day] = tasks;
  saveAppData(data);
}

export function hasPin() {
  return !!localStorage.getItem(PIN_KEY);
}

export function getPin() {
  return localStorage.getItem(PIN_KEY) || '';
}

export async function setPin(pin) {
  const hashed = await hashPin(pin);
  localStorage.setItem(PIN_KEY, hashed);
}

export async function verifyPinInput(attempt) {
  const storedHash = getPin();
  if (!storedHash) return false;
  return await verifyPin(attempt, storedHash);
}

export function removePin() {
  localStorage.removeItem(PIN_KEY);
}

export function exportAllData() {
  return loadAppData();
}

export function importAllData(jsonData) {
  saveAppData(jsonData);
}

export function resetAllData() {
  localStorage.removeItem(STORAGE_KEY);
}
