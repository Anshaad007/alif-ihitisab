# 🌙 ALIF Online Moral School — Monthly Ihtisab Tracker

A production-grade React application for tracking daily Islamic moral tasks throughout the month.

## ✨ Features

- **Daily Tracker** — 15 Islamic tasks with Yes/No toggles, grouped by category
- **Calendar View** — Color-coded month view (green/yellow/red)
- **Analytics** — Weekly & daily charts, streak tracking, habit insights
- **Badges** — 6 achievement badges with unlock system
- **PDF Report** — Professional A4 export with signatures
- **PIN Lock** — Optional 4-digit security
- **Backup/Restore** — JSON export/import
- **WhatsApp Share** — One-tap daily report sharing
- **Daily Journal** — Reflection text per day
- **Daily Quotes** — 20 built-in Islamic quotes

## 🏗 Folder Structure

```
src/
├── components/
│   ├── ui/             # Reusable UI primitives (Card, Button, etc.)
│   ├── Header/         # App header with bismillah & student info
│   ├── Navigation/     # Tab navigation bar
│   ├── PinLock/        # Full-screen PIN entry overlay
│   ├── DailyTab/       # Daily task tracker
│   ├── CalendarTab/    # Monthly calendar view
│   ├── AnalyticsTab/   # Charts & statistics
│   ├── BadgesTab/      # Achievement badges
│   ├── ReportTab/      # Monthly summary & PDF export
│   └── SetupTab/       # Profile, PIN, backup/restore
├── hooks/
│   └── useAppState.js  # Central state, PIN lock, quote hooks
├── utils/
│   ├── calculations.js # Score, streaks, analytics logic
│   └── storage.js      # localStorage helpers
├── data/
│   └── constants.js    # Tasks, quotes, badge definitions
├── styles/
│   └── global.css      # CSS variables, base styles, animations
├── App.jsx             # Root component
└── index.js            # Entry point
```

## 🚀 Getting Started

```bash
npm install
npm start
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## 📦 Build for Production

```bash
npm run build
```

The `build/` folder can be deployed to Netlify, Vercel, GitHub Pages, etc.

## 🎨 Design

- **Aesthetic**: Islamic luxury — warm beige, deep brown, forest green, gold accents
- **Fonts**: Amiri (Arabic/display), Tajawal (UI)
- **Pattern**: Subtle diamond geometric background
- **Animations**: Staggered fade-up on tab change

## 📖 Tech Stack

- React 18 (hooks-based, no class components)
- CSS Modules (scoped styles per component)
- Chart.js + react-chartjs-2 (analytics charts)
- html2canvas + jsPDF (PDF export)
- localStorage (all data persistence, no backend)
