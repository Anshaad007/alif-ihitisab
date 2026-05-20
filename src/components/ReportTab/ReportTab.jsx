// =============================================
// components/ReportTab/ReportTab.jsx
// =============================================

import { useRef, useState } from 'react';
import { Card, CardTitle, Button } from '../ui/UI';
import { TASKS } from '../../data/constants';
import {
  getDaysInMonth,
  formatMonthLabel,
  calcMonthlyAnalytics,
  calcStreaks,
  calcDayScore,
  calcPrayerScore,
  getPerformance,
  getCombinedRemark,
  getGrade,
} from '../../utils/calculations';
import styles from './ReportTab.module.css';

export default function ReportTab({ profile, monthData }) {
  const days = getDaysInMonth(profile?.month);
  const analytics = calcMonthlyAnalytics(monthData, days);
  const streaks = calcStreaks(monthData, days);
  const monthLabel = formatMonthLabel(profile?.month);
  const [exporting, setExporting] = useState(false);
  const pdfRef = useRef();

  // Format current date for display
  const getCurrentDateDisplay = () => {
    const now = new Date();
    const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    return now.toLocaleDateString('en-US', options);
  };

  const {
    totalYes,
    overallPct,
    strongestHabit,
    weakestHabit,
    prayerOverallPct,
    totalPrayerPoints,
  } = analytics;

  // Calculate overall performance analysis
  const overallAnalysis = getCombinedRemark(overallPct, prayerOverallPct);

  const tableRows = [];

  for (let d = 1; d <= days; d++) {
    const t = monthData[d];
    if (t) {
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
      const { prayerScore, prayerPct } = calcPrayerScore(t);
      const combinedRemark = getCombinedRemark(pct, prayerPct);
      tableRows.push({ d, score, pct, prayerScore, prayerPct, remark: combinedRemark });
    } else {
      tableRows.push({
        d,
        score: null,
        pct: null,
        prayerScore: null,
        prayerPct: null,
        remark: 'No Data',
      });
    }
  }

  const exportPDF = async () => {
    if (exporting) return;
    setExporting(true);
    try {
      pdfRef.current.style.display = 'block';
      const html2canvas = (await import('html2canvas')).default;
      const { jsPDF } = await import('jspdf');

      const canvas = await html2canvas(pdfRef.current, {
        scale: 2,
        useCORS: true,
        backgroundColor: '#ffffff',
        logging: false,
        width: 794,
        height: pdfRef.current.scrollHeight,
      });

      pdfRef.current.style.display = 'none';

      const pdf = new jsPDF('p', 'mm', 'a4');
      const pw = pdf.internal.pageSize.getWidth();
      const ph = pdf.internal.pageSize.getHeight();
      const imgW = pw;
      const imgH = (canvas.height / canvas.width) * imgW;

      if (imgH <= ph) {
        pdf.addImage(canvas.toDataURL('image/jpeg', 0.93), 'JPEG', 0, 0, imgW, imgH);
      } else {
        let yOffset = 0;
        const pagePixels = (ph / imgW) * canvas.width;
        while (yOffset < canvas.height) {
          const slice = document.createElement('canvas');
          slice.width = canvas.width;
          slice.height = Math.min(pagePixels, canvas.height - yOffset);
          slice
            .getContext('2d')
            .drawImage(
              canvas,
              0,
              yOffset,
              canvas.width,
              slice.height,
              0,
              0,
              canvas.width,
              slice.height
            );
          if (yOffset > 0) pdf.addPage();
          const sliceH = (slice.height / canvas.width) * imgW;
          pdf.addImage(slice.toDataURL('image/jpeg', 0.93), 'JPEG', 0, 0, imgW, sliceH);
          yOffset += slice.height;
        }
      }

      pdf.save(
        `ALIF_Report_${profile?.name?.replace(/\s+/g, '_') || 'Student'}_${profile?.month}_Prayer_Included.pdf`
      );
    } catch (e) {
      console.error(e);
      alert('PDF export failed. Please try again.');
      pdfRef.current.style.display = 'none';
    } finally {
      setExporting(false);
    }
  };

  return (
    <div>
      {/* Summary */}
      <div className={styles.summaryGrid}>
        {[
          {
            val: `${overallPct}%`,
            lbl: 'Tasks %',
            color: overallPct >= 75 ? '#2c5436' : '#7d4e00',
          },
          {
            val: `${prayerOverallPct}%`,
            lbl: 'Prayer %',
            color: prayerOverallPct >= 75 ? '#2c5436' : '#7d4e00',
          },
          { val: totalYes, lbl: 'Total Yes', color: '#2c5436' },
          { val: totalPrayerPoints, lbl: 'Prayer Points', color: '#2c5436' },
          { val: getGrade(overallPct), lbl: 'Grade', color: '#4e2f0e' },
          {
            val: overallAnalysis,
            lbl: 'Overall',
            color:
              overallAnalysis.includes('Outstanding') || overallAnalysis.includes('Excellent')
                ? '#2c5436'
                : overallAnalysis.includes('Good') || overallAnalysis.includes('Fair')
                  ? '#7d4e00'
                  : '#8b0000',
          },
        ].map((s, i) => (
          <div key={i} className={`${styles.summaryCard} animate-fade-up stagger-${i + 1}`}>
            <div className={styles.summaryVal} style={{ color: s.color }}>
              {s.val}
            </div>
            <div className={styles.summaryLbl}>{s.lbl}</div>
          </div>
        ))}
      </div>

      {/* Current Date Display */}
      <div className={`${styles.currentDateDisplay} animate-fade-up stagger-1`}>
        <span>📆 Today's Date: {getCurrentDateDisplay()}</span>
      </div>

      {/* Performance Banner */}
      <div className={`${styles.perfBanner} animate-fade-up`}>
        <div className={styles.perfIcon}>
          {overallPct >= 90 ? '🌟' : overallPct >= 75 ? '✅' : overallPct >= 60 ? '📈' : '💪'}
        </div>
        <div>
          <div className={styles.perfLabel}>{getPerformance(overallPct)}</div>
          <div className={styles.perfSub}>
            {overallPct >= 90
              ? 'MashaAllah! Outstanding performance this month.'
              : overallPct >= 75
                ? 'Alhamdulillah! Keep up the great work.'
                : overallPct >= 60
                  ? 'Good effort! Push a little harder.'
                  : 'Do not give up — every day is a new chance to improve.'}
          </div>
        </div>
      </div>

      {/* Daily table */}
      <Card className="animate-fade-up">
        <CardTitle icon="📆">Daily Record</CardTitle>
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Day</th>
                <th>Tasks</th>
                <th>%</th>
                <th>Prayer</th>
                <th>Prayer %</th>
                <th>Remark</th>
              </tr>
            </thead>
            <tbody>
              {tableRows.map(r => (
                <tr key={r.d} className={r.pct === null ? styles.emptyRow : ''}>
                  <td>Day {r.d}</td>
                  <td>{r.score !== null ? `${r.score}/15` : '—'}</td>
                  <td>
                    {r.pct !== null ? (
                      <span
                        className={`${styles.pctBadge} ${r.pct >= 75 ? styles.pctGreen : r.pct >= 50 ? styles.pctYellow : styles.pctRed}`}
                      >
                        {r.pct}%
                      </span>
                    ) : (
                      '—'
                    )}
                  </td>
                  <td>{r.prayerScore !== null ? `${r.prayerScore}/15` : '—'}</td>
                  <td>
                    {r.prayerPct !== null ? (
                      <span
                        className={`${styles.pctBadge} ${r.prayerPct >= 75 ? styles.pctGreen : r.prayerPct >= 50 ? styles.pctYellow : styles.pctRed}`}
                      >
                        {r.prayerPct}%
                      </span>
                    ) : (
                      '—'
                    )}
                  </td>
                  <td>{r.remark || '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Export */}
      <Card className="animate-fade-up">
        <CardTitle icon="📄">Export Report</CardTitle>
        <p style={{ fontSize: 13, color: 'var(--tan-500)', marginBottom: 16, lineHeight: 1.6 }}>
          Generate a professional A4 PDF report with full details, signature section, and all
          performance data.
        </p>
        <Button variant="gold" size="lg" onClick={exportPDF} disabled={exporting}>
          {exporting ? '⏳ Generating PDF…' : '⬇️ Export A4 PDF Report'}
        </Button>
      </Card>

      {/* Hidden PDF template */}
      <div ref={pdfRef} style={{ display: 'none' }}>
        <PdfTemplate
          profile={profile}
          monthLabel={monthLabel}
          analytics={analytics}
          streaks={streaks}
          tableRows={tableRows}
          strongestHabit={strongestHabit}
          weakestHabit={weakestHabit}
        />
      </div>
    </div>
  );
}

/* ---- PDF Template ---- */
function PdfTemplate({ profile, monthLabel, analytics, streaks, tableRows }) {
  const { totalYes, overallPct, bestDay } = analytics;
  const { strongestHabit, weakestHabit, prayerOverallPct } = analytics;
  const filledRows = tableRows.filter(r => r.pct !== null);

  // Calculate overall analysis for PDF
  const overallAnalysis = getCombinedRemark(overallPct, prayerOverallPct);

  const cell = (v, align = 'left', bold = false) => ({
    padding: '5px 8px',
    border: '1px solid #e0d0b8',
    textAlign: align,
    fontWeight: bold ? '700' : '400',
    fontSize: 10,
    color: '#3b2410',
  });

  return (
    <div
      style={{
        width: 794,
        maxWidth: 794,
        background: '#fff',
        padding: '40px 48px',
        fontFamily: 'Arial, sans-serif',
        fontSize: 11,
        color: '#3b2410',
        boxSizing: 'border-box',
      }}
    >
      {/* Header */}
      <div
        style={{
          textAlign: 'center',
          borderBottom: '3px solid #4e2f0e',
          paddingBottom: 20,
          marginBottom: 20,
        }}
      >
        <img
          src="/alif-logo.jpeg"
          alt="ALIF Logo"
          style={{ width: 80, height: 80, objectFit: 'contain', marginBottom: 8 }}
        />
        <div style={{ fontSize: 22, fontWeight: '800', color: '#4e2f0e', letterSpacing: 2 }}>
          ALIF ONLINE MORAL SCHOOL
        </div>
        <div style={{ fontSize: 14, color: '#8b6035', marginTop: 4, letterSpacing: 1 }}>
          Monthly Ihtisab Progress Report
        </div>
        <div style={{ fontSize: 12, color: '#c8a47a', marginTop: 4 }}>{monthLabel}</div>
        <div
          style={{
            fontSize: 16,
            color: '#8b6035',
            marginTop: 8,
            fontFamily: 'Georgia, serif',
            direction: 'rtl',
          }}
        >
          بِسْمِ اللهِ الرَّحْمٰنِ الرَّحِيْمِ
        </div>
      </div>

      {/* Student info */}
      <div
        style={{
          background: '#f7efe0',
          padding: '12px 16px',
          borderRadius: 8,
          marginBottom: 16,
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: '6px 24px',
        }}
      >
        {[
          ['Student Name', profile?.name || '—'],
          ['Class', profile?.cls || '—'],
          ['Roll Number', profile?.roll || '—'],
          ['Month', monthLabel],
        ].map(([k, v]) => (
          <div key={k} style={{ fontSize: 11 }}>
            <b style={{ color: '#6b4520' }}>{k}:</b> {v}
          </div>
        ))}
      </div>

      {/* Score summary */}
      <div
        style={{
          background: '#4e2f0e',
          borderRadius: 8,
          padding: '14px 16px',
          marginBottom: 16,
          display: 'grid',
          gridTemplateColumns: 'repeat(5,1fr)',
          gap: 8,
          textAlign: 'center',
        }}
      >
        {[
          ['Task Score', totalYes],
          ['Prayer Points', analytics.totalPrayerPoints],
          ['Max Possible', filledRows.length * 15],
          ['Task %', `${overallPct}%`],
          ['Prayer %', `${analytics.prayerOverallPct}%`],
        ].map(([k, v]) => (
          <div key={k}>
            <div style={{ fontSize: 20, fontWeight: '800', color: '#f0d080' }}>{v}</div>
            <div
              style={{
                fontSize: 9,
                color: 'rgba(255,255,255,0.7)',
                textTransform: 'uppercase',
                letterSpacing: 1,
              }}
            >
              {k}
            </div>
          </div>
        ))}
      </div>

      {/* Daily table */}
      <div style={{ marginBottom: 16 }}>
        <div style={{ fontSize: 13, fontWeight: '800', color: '#4e2f0e', marginBottom: 8 }}>
          Daily Performance
        </div>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ background: '#ede0cc' }}>
              {['Day', 'Tasks', '%', 'Prayer', 'Prayer %', 'Remark'].map(h => (
                <th
                  key={h}
                  style={{ ...cell('left', true), fontWeight: '700', background: '#ede0cc' }}
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {tableRows.map(r => (
              <tr key={r.d}>
                <td style={cell()}>Day {r.d}</td>
                <td style={cell()}>{r.score !== null ? `${r.score}/15` : '—'}</td>
                <td style={cell()}>{r.pct !== null ? `${r.pct}%` : '—'}</td>
                <td style={cell()}>{r.prayerScore !== null ? `${r.prayerScore}/15` : '—'}</td>
                <td style={cell()}>{r.prayerPct !== null ? `${r.prayerPct}%` : '—'}</td>
                <td style={cell()}>{r.remark || '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Summary */}
      <div
        style={{ background: '#f7efe0', padding: '12px 16px', borderRadius: 8, marginBottom: 16 }}
      >
        <div style={{ fontSize: 13, fontWeight: '800', color: '#4e2f0e', marginBottom: 8 }}>
          Performance Summary
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '5px 24px' }}>
          {[
            ['Task Score', totalYes],
            ['Prayer Points', analytics.totalPrayerPoints],
            ['Task %', `${overallPct}%`],
            ['Prayer %', `${analytics.prayerOverallPct}%`],
            ['Best Day', `Day ${bestDay.d} (${bestDay.pct}%)`],
            [
              'Best Prayer Day',
              `Day ${analytics.bestPrayerDay.d} (${analytics.bestPrayerDay.prayerPct}%)`,
            ],
            ['Current Streak', `${streaks.current} days`],
            ['Longest Streak', `${streaks.longest} days`],
            ['Performance Level', getPerformance(overallPct)],
            ['Overall Analysis', overallAnalysis],
            ['Strongest Habit', TASKS[strongestHabit]?.text?.substring(0, 40) + '…'],
            ['Weakest Habit', TASKS[weakestHabit]?.text?.substring(0, 40) + '…'],
          ].map(([k, v]) => (
            <div key={k} style={{ fontSize: 10 }}>
              <b style={{ color: '#6b4520' }}>{k}:</b> {v}
            </div>
          ))}
        </div>
      </div>

      {/* Signatures */}
      <div
        style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 20, marginBottom: 20 }}
      >
        {['Parent Signature', 'Teacher Signature', 'Date & Remarks'].map(s => (
          <div key={s} style={{ borderTop: '2px solid #4e2f0e', paddingTop: 8 }}>
            <div style={{ fontSize: 10, color: '#b08050', marginBottom: 32 }}>{s}</div>
            <div style={{ borderTop: '1px solid #ccc' }} />
          </div>
        ))}
      </div>

      {/* Footer */}
      <div
        style={{
          textAlign: 'center',
          borderTop: '2px solid #4e2f0e',
          paddingTop: 12,
          color: '#8b6035',
          fontSize: 10,
        }}
      >
        <div style={{ fontWeight: '700', marginBottom: 2 }}>ALIF ONLINE MORAL SCHOOL</div>
        <div>Monthly Ihtisab Progress Report • {monthLabel}</div>
        <div
          style={{
            marginTop: 4,
            fontFamily: 'Georgia, serif',
            direction: 'rtl',
            fontSize: 12,
            color: '#b08050',
          }}
        >
          اللَّهُمَّ أَعِنَّا عَلَى ذِكْرِكَ وَشُكْرِكَ وَحُسْنِ عِبَادَتِكَ
        </div>
      </div>
    </div>
  );
}
