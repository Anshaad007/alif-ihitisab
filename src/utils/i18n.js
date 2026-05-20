// =============================================
// utils/i18n.js — Internationalization
// =============================================

const translations = {
  en: {
    // Navigation
    dashboard: 'Dashboard',
    daily: 'Daily',
    calendar: 'Calendar',
    analytics: 'Analytics',
    badges: 'Badges',
    reminders: 'Reminders',
    report: 'Report',
    setup: 'Setup',

    // Common
    save: 'Save',
    cancel: 'Cancel',
    confirm: 'Confirm',
    yes: 'Yes',
    no: 'No',
    loading: 'Loading...',
    error: 'Error',
    success: 'Success',

    // Setup
    setupTitle: 'Setup Your Profile',
    studentName: 'Student Name',
    month: 'Month',
    year: 'Year',
    pinCode: 'PIN Code (optional)',
    pinCodeHint: 'Set a 4-digit PIN to protect your data',

    // Daily Tasks
    dailyTasks: 'Daily Tasks',
    markComplete: 'Mark as Complete',
    markIncomplete: 'Mark as Incomplete',
    todaysProgress: "Today's Progress",
    completed: 'Completed',
    remaining: 'Remaining',

    // Calendar
    calendarView: 'Calendar View',
    perfectDay: 'Perfect Day',
    goodDay: 'Good Day',
    averageDay: 'Average Day',
    poorDay: 'Poor Day',

    // Analytics
    analyticsTitle: 'Analytics',
    monthlyOverview: 'Monthly Overview',
    taskCompletion: 'Task Completion',
    streaks: 'Streaks',
    currentStreak: 'Current Streak',
    longestStreak: 'Longest Streak',

    // Badges
    badgesTitle: 'Achievement Badges',
    earnedBadges: 'Earned Badges',
    availableBadges: 'Available Badges',

    // Reminders
    remindersTitle: 'Reminders & Notifications',
    enableReminders: 'Enable Daily Reminders',
    reminderTime: 'Reminder Time',
    enableStreakProtection: 'Enable Streak Protection',
    streakProtectionHours: 'Streak Protection Hours',
    streakProtectionHint: 'Get notified if you might break your streak',

    // Report
    reportTitle: 'Monthly Report',
    generateReport: 'Generate Report',
    exportPDF: 'Export as PDF',

    // Accessibility
    screenReaderHint: 'Use keyboard navigation or screen reader for better accessibility',
    keyboardShortcuts: 'Keyboard Shortcuts',
    shortcutsHelp: 'Press ? for keyboard shortcuts',

    // Settings
    language: 'Language',
    english: 'English',
    malayalam: 'മലയാളം',
    fontSize: 'Font Size',
    small: 'Small',
    medium: 'Medium',
    large: 'Large',
    extraLarge: 'Extra Large',
    darkMode: 'Dark Mode',
    darkModeDesc: 'Switch to dark theme for better viewing in low light',

    // Tasks
    morningDua: 'Did you wake up and recite the morning dua?',
    salamParents: 'Did you say Salam to your parents?',
    quranRecitation: "Did you recite the Qur'an portion given in Madrasa?",
    obeyParents: 'Did you obey your parents without arguing?',
    arabicHomework: 'Did you complete Arabic homework and send it to the group?',
    loveFamily: 'Did you show love and respect to family members?',
    rawathibPrayers: 'Did you pray all rawathib sunnah prayers?',
    maghribPrayer: 'Did you perform Maghrib prayer properly?',
    reciteDuasDhikr: 'Did you recite the Duas and Dhikr you learned?',
    sendIslamicStudies: 'Did you send Islamic Studies activities to the group?',
    prayTeachers: 'Did you pray for your teachers?',
    playHappily: 'Did you play happily with friends?',
    quranAudio: "Did you listen to the Qur'an teacher's audio class at least 3 times?",
    writeNotes: 'Did you write lesson notes neatly?',
    sleepDuas: 'Before sleeping, did you recite Surah Al-Fatiha, An-Naas, Al-Falaq, and Al-Ikhlas?',
    fasting: 'Did you fast along with your family (if applicable)?',
    duasDhikr: 'Did you recite the Duas and Dhikr you learned?',
    islamicActivities: 'Did you send Islamic Studies activities to the group?',
  },
  ml: {
    // Navigation
    daily: 'ദൈനംദിനം',
    calendar: 'കലണ്ടർ',
    analytics: 'അനലിറ്റിക്സ്',
    badges: 'ബാഡ്ജുകൾ',
    reminders: 'ഓർമ്മപ്പെടുത്തലുകൾ',
    report: 'റിപ്പോർട്ട്',
    setup: 'ക്രമീകരണം',

    // Common
    save: 'സംരക്ഷിക്കുക',
    cancel: 'റദ്ദാക്കുക',
    confirm: 'സ്ഥിരീകരിക്കുക',
    yes: 'അതെ',
    no: 'ഇല്ല',
    loading: 'ലോഡിംഗ്...',
    error: 'പിശക്',
    success: 'വിജയം',

    // Setup
    setupTitle: 'നിങ്ങളുടെ പ്രൊഫൈൽ സജ്ജമാക്കുക',
    studentName: 'വിദ്യാർത്ഥിയുടെ പേര്',
    month: 'മാസം',
    year: 'വർഷം',
    pinCode: 'പിൻ കോഡ് (ഓപ്ഷണൽ)',
    pinCodeHint: 'നിങ്ങളുടെ ഡാറ്റ പരിരക്ഷിക്കാൻ 4 അക്ക പിൻ സജ്ജമാക്കുക',

    // Daily Tasks
    dailyTasks: 'ദൈനംദിന ജോലികൾ',
    markComplete: 'പൂർത്തിയാക്കിയതായി അടയാളപ്പെടുത്തുക',
    markIncomplete: 'പൂർത്തിയാക്കാത്തതായി അടയാളപ്പെടുത്തുക',
    todaysProgress: 'ഇന്നത്തെ പുരോഗതി',
    completed: 'പൂർത്തിയാക്കി',
    remaining: 'ബാക്കി',

    // Calendar
    calendarView: 'കലണ്ടർ കാഴ്ച',
    perfectDay: 'പൂർണ്ണ ദിവസം',
    goodDay: 'നല്ല ദിവസം',
    averageDay: 'ശരാശരി ദിവസം',
    poorDay: 'മോശം ദിവസം',

    // Analytics
    analyticsTitle: 'അനലിറ്റിക്സ്',
    monthlyOverview: 'മാസപതിപ്പ് അവലോകനം',
    taskCompletion: 'ജോലി പൂർത്തീകരണം',
    streaks: 'സ്ട്രീക്കുകൾ',
    currentStreak: 'നിലവിലെ സ്ട്രീക്ക്',
    longestStreak: 'ഏറ്റവും നീണ്ട സ്ട്രീക്ക്',

    // Badges
    badgesTitle: 'അച്ചീവ്മെന്റ് ബാഡ്ജുകൾ',
    earnedBadges: 'നേടിയ ബാഡ്ജുകൾ',
    availableBadges: 'ലഭ്യമായ ബാഡ്ജുകൾ',

    // Reminders
    remindersTitle: 'ഓർമ്മപ്പെടുത്തലുകളും അറിയിപ്പുകളും',
    enableReminders: 'ദൈനംദിന ഓർമ്മപ്പെടുത്തലുകൾ പ്രവർത്തനക്ഷമമാക്കുക',
    reminderTime: 'ഓർമ്മപ്പെടുത്തൽ സമയം',
    enableStreakProtection: 'സ്ട്രീക്ക് പരിരക്ഷ പ്രവർത്തനക്ഷമമാക്കുക',
    streakProtectionHours: 'സ്ട്രീക്ക് പരിരക്ഷ മണിക്കൂറുകൾ',
    streakProtectionHint: 'നിങ്ങളുടെ സ്ട്രീക്ക് തകർക്കാൻ പോകുന്നുവെങ്കിൽ അറിയിപ്പ് ലഭിക്കുക',

    // Report
    reportTitle: 'മാസപതിപ്പ് റിപ്പോർട്ട്',
    generateReport: 'റിപ്പോർട്ട് ഉത്പാദിപ്പിക്കുക',
    exportPDF: 'PDF ആയി എക്സ്പോർട്ട് ചെയ്യുക',

    // Accessibility
    screenReaderHint:
      'മികച്ച ആക്സസിബിലിറ്റിക്കായി കീബോർഡ് നാവിഗേഷൻ അല്ലെങ്കിൽ സ്ക്രീൻ റീഡർ ഉപയോഗിക്കുക',
    keyboardShortcuts: 'കീബോർഡ് ഷോർട്ട്കട്ടുകൾ',
    shortcutsHelp: 'കീബോർഡ് ഷോർട്ട്കട്ടുകൾക്കായി ? അമർത്തുക',

    // Settings
    language: 'ഭാഷ',
    english: 'English',
    malayalam: 'മലയാളം',
    fontSize: 'അക്ഷര വലുപ്പം',
    small: 'ചെറുത്',
    medium: 'ഇടത്തരം',
    large: 'വലുത്',
    extraLarge: 'വളരെ വലുത്',
    darkMode: 'ഡാർക്ക് മോഡ്',
    darkModeDesc: 'കുറഞ്ഞ പ്രകാശത്തിൽ നല്ല കാഴ്ചയ്ക്കായി ഡാർക്ക് തീമിലേക്ക് മാറുക',

    // Tasks
    morningDua: 'നിങ്ങൾക്ക് ഉണർന്ന് രാവിലെ ദുആ ചൊല്ലിയോ?',
    salamParents: 'നിങ്ങളുടെ മാതാപിതാക്കൾക്ക് സലാം പറഞ്ഞോ?',
    quranRecitation: 'മദ്രസയിൽ നൽകിയ ഖുർആൻ ഭാഗം ചൊല്ലിയോ?',
    obeyParents: 'നിങ്ങൾ മാതാപിതാക്കളെ തർക്കമില്ലാതെ അനുസരിച്ചോ?',
    arabicHomework: 'അറബിക് ഹോംവർക്ക് പൂർത്തിയാക്കി ഗ്രൂപ്പിലേക്ക് അയച്ചോ?',
    loveFamily: 'കുടുംബാംഗങ്ങളോട് സ്നേഹവും ആദരവും കാണിച്ചോ?',
    rawathibPrayers: 'നിങ്ങൾ എല്ലാ റവാത്തിബ് സുന്നത്ത് പ്രാർത്ഥനകളും നിർവഹിച്ചോ?',
    maghribPrayer: 'മഗ്രിബ് നമസ്കാരം ശരിയായി നിർവഹിച്ചോ?',
    reciteDuasDhikr: 'നിങ്ങൾ പഠിച്ച ദുആകളും ധിക്രും ചൊല്ലിയോ?',
    sendIslamicStudies: 'ഇസ്ലാമിക് സ്റ്റഡീസ് ആക്ടിവിറ്റികൾ ഗ്രൂപ്പിലേക്ക് അയച്ചോ?',
    prayTeachers: 'നിങ്ങളുടെ അധ്യാപകർക്കായി പ്രാർത്ഥിച്ചോ?',
    playHappily: 'സുഹൃത്തുക്കളുമായി സന്തോഷത്തോടെ കളിച്ചോ?',
    quranAudio: 'ഖുർആൻ അധ്യാപകന്റെ ഓഡിയോ ക്ലാസ് കുറഞ്ഞത് 3 തവണ കേട്ടോ?',
    writeNotes: 'പാഠക്കുറിപ്പുകൾ സുന്ദരമായി എഴുതിയോ?',
    sleepDuas: 'ഉറങ്ങുന്നതിന് മുമ്പ് സൂറത്ത് അൽ-ഫാത്തിഹ, അന്നാസ്, അൽ-ഫലഖ്, അൽ-ഇഖ്ലാസ് ചൊല്ലിയോ?',
    fasting: 'നിങ്ങളുടെ കുടുംബവുമായി ഉപവസിച്ചോ (പ്രയോഗമുണ്ടെങ്കിൽ)?',
    duasDhikr: 'നിങ്ങൾ പഠിച്ച ദുആകളും ധിക്രും ചൊല്ലിയോ?',
    islamicActivities: 'ഇസ്ലാമിക് സ്റ്റഡീസ് ആക്ടിവിറ്റികൾ ഗ്രൂപ്പിലേക്ക് അയച്ചോ?',

    // Custom Teacher Tasks
    taraweehMosque: 'നിങ്ങൾ പള്ളിയിൽ തറാവീഹ് നമസ്കാരത്തിൽ പങ്കെടുത്തോ?',
    dailySadaqa: 'നിങ്ങൾ ഇന്ന് സദക്ക നൽകിയോ?',
    memorizeVerse: 'ഇന്ന് നിങ്ങൾക്ക് നൽകിയ പുതിയ ഖുർആൻ വചന മനഃപാഠമാക്കിയോ?',
    controlAnger: 'പ്രേരിപ്പെടുമ്പോൾ നിങ്ങളുടെ കോപം നിയന്ത്രിച്ചോ?',
    helpIftar: 'ഇഫ്താർ തയാറാക്കാൻ നിങ്ങളുടെ അമ്മയെ സഹായിച്ചോ?',
  },
};

let currentLanguage = 'en';

export function setLanguage(lang) {
  if (translations[lang]) {
    currentLanguage = lang;
    localStorage.setItem('alif-language', lang);
    // Update document direction for RTL languages if needed
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  }
}

export function getLanguage() {
  return currentLanguage;
}

export function getAvailableLanguages() {
  return Object.keys(translations);
}

export function t(key, fallback = key) {
  return translations[currentLanguage]?.[key] || translations.en[key] || fallback;
}

// Initialize language from localStorage
export function initLanguage() {
  const saved = localStorage.getItem('alif-language');
  if (saved && translations[saved]) {
    setLanguage(saved);
  }
}
