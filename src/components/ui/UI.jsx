// =============================================
// components/ui/UI.jsx — Shared UI Components
// =============================================

import { useState } from 'react';
import styles from './ui.module.css';
import { getGrade } from '../../utils/calculations';

/* ---- Card ---- */
export function Card({ children, className = '', glass = false, variant = 'default', style = {} }) {
  const variantMap = {
    default: styles.card,
    glass: styles.cardGlass,
    luxury: styles.cardLuxury,
    premium: styles.cardPremium,
    task: styles.cardTask,
    interactive: styles.cardInteractive,
  };
  
  const cardClass = variant === 'glass' ? styles.cardGlass : variantMap[variant] || styles.card;
  
  return (
    <div className={`${cardClass} ${className}`} style={style}>
      {children}
    </div>
  );
}

export function CardTitle({ icon, children }) {
  return (
    <div className={styles.cardTitle}>
      {icon && <span className={styles.cardTitleIcon}>{icon}</span>}
      <span>{children}</span>
    </div>
  );
}

/* ---- Buttons ---- */
export function Button({
  children,
  onClick,
  variant = 'primary',
  size = 'md',
  full = false,
  disabled = false,
  className = '',
  type = 'button',
  icon = null,
  glow = false,
}) {
  const variantMap = {
    primary: styles.btnPrimary,
    secondary: styles.btnSecondary,
    green: styles.btnGreen,
    gold: styles.btnGold,
    danger: styles.btnDanger,
    outline: styles.btnOutline,
    ghost: styles.btnGhost,
    luxury: styles.btnLuxury,
    gradient: styles.btnGradient,
  };
  const sizeMap = { sm: styles.btnSm, lg: styles.btnLg, md: '' };
  
  return (
    <button
      type={type}
      className={`${styles.btn} ${variantMap[variant]} ${sizeMap[size]} ${full ? styles.btnFull : ''} ${glow ? styles.btnGlow : ''} ${className}`}
      onClick={onClick}
      disabled={disabled}
    >
      {icon && <span className={styles.btnIcon}>{icon}</span>}
      {children}
    </button>
  );
}

/* ---- Form ---- */
export function FormGroup({ label, children }) {
  return (
    <div className={styles.formGroup}>
      {label && <label className={styles.formLabel}>{label}</label>}
      {children}
    </div>
  );
}

export function FormInput({ label, ...props }) {
  return (
    <FormGroup label={label}>
      <input className={styles.formInput} {...props} />
    </FormGroup>
  );
}

export function FormSelect({ label, children, ...props }) {
  return (
    <FormGroup label={label}>
      <select className={styles.formInput} {...props}>
        {children}
      </select>
    </FormGroup>
  );
}

/* ---- Progress Bar ---- */
export function ProgressBar({ value, label, showPct = true, variant }) {
  const pct = Math.min(100, Math.max(0, value));
  const v = variant || (pct >= 75 ? 'success' : pct >= 50 ? 'warning' : 'danger');
  return (
    <div className={styles.progressWrap}>
      {(label || showPct) && (
        <div className={styles.progressHeader}>
          <span>{label}</span>
          {showPct && <span>{pct}%</span>}
        </div>
      )}
      <div className={styles.progressTrack}>
        <div
          className={`${styles.progressFill} ${styles[`progress${v.charAt(0).toUpperCase() + v.slice(1)}`]}`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}

/* ---- Stat Box ---- */
export function StatBox({ value, label, color, suffix = '' }) {
  return (
    <div className={styles.statBox}>
      <div className={styles.statValue} style={color ? { color } : {}}>
        {value}
        {suffix}
      </div>
      <div className={styles.statLabel}>{label}</div>
    </div>
  );
}

/* ---- Grade Pill ---- */
export function GradePill({ pct }) {
  const grade = getGrade(pct);
  const map = {
    'A+': styles.gradeAPlus,
    A: styles.gradeA,
    B: styles.gradeB,
    C: styles.gradeC,
    D: styles.gradeD,
  };
  return <span className={`${styles.gradePill} ${map[grade]}`}>{grade}</span>;
}

/* ---- Divider ---- */
export function Ornament() {
  return (
    <div className={styles.divider}>
      <div className={styles.dividerLine} />
      <span>✦ ✦ ✦</span>
      <div className={styles.dividerLine} />
    </div>
  );
}

/* ---- Grid helpers ---- */
export function Grid({ cols = 2, children, gap }) {
  const cls = { 2: styles.grid2, 3: styles.grid3, 4: styles.grid4 }[cols] || styles.grid2;
  return (
    <div className={cls} style={gap ? { gap } : {}}>
      {children}
    </div>
  );
}

export function FlexRow({ children, style = {} }) {
  return (
    <div className={styles.flexRow} style={style}>
      {children}
    </div>
  );
}

/* ---- Switch/Toggle ---- */
export function Switch({ id, checked, onChange, disabled = false, ariaLabel, ariaDescribedBy }) {
  return (
    <button
      id={id}
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={ariaLabel}
      aria-describedby={ariaDescribedBy}
      className={`${styles.switch} ${checked ? styles.switchOn : styles.switchOff} ${disabled ? styles.switchDisabled : ''}`}
      onClick={() => !disabled && onChange(!checked)}
      disabled={disabled}
    >
      <span className={styles.switchHandle} />
    </button>
  );
}

/* ---- Enhanced Components ---- */

/* ---- Badge Component ---- */
export function Badge({ children, variant = 'default', size = 'md', className = '' }) {
  const variantMap = {
    default: styles.badgeDefault,
    success: styles.badgeSuccess,
    warning: styles.badgeWarning,
    danger: styles.badgeDanger,
    gold: styles.badgeGold,
    luxury: styles.badgeLuxury,
  };
  const sizeMap = { sm: styles.badgeSm, lg: styles.badgeLg, md: '' };
  
  return (
    <span className={`${styles.badge} ${variantMap[variant]} ${sizeMap[size]} ${className}`}>
      {children}
    </span>
  );
}

/* ---- Avatar Component ---- */
export function Avatar({ src, alt, size = 'md', fallback, className = '' }) {
  const sizeMap = { 
    xs: styles.avatarXs, 
    sm: styles.avatarSm, 
    md: styles.avatarMd, 
    lg: styles.avatarLg, 
    xl: styles.avatarXl 
  };
  
  return (
    <div className={`${styles.avatar} ${sizeMap[size]} ${className}`}>
      {src ? (
        <img src={src} alt={alt} className={styles.avatarImg} />
      ) : (
        <span className={styles.avatarFallback}>{fallback}</span>
      )}
    </div>
  );
}

/* ---- Icon Button Component ---- */
export function IconButton({ 
  icon, 
  onClick, 
  variant = 'ghost', 
  size = 'md', 
  disabled = false, 
  className = '',
  ariaLabel 
}) {
  const variantMap = {
    ghost: styles.iconBtnGhost,
    primary: styles.iconBtnPrimary,
    luxury: styles.iconBtnLuxury,
    danger: styles.iconBtnDanger,
  };
  const sizeMap = { sm: styles.iconBtnSm, lg: styles.iconBtnLg, md: '' };
  
  return (
    <button
      type="button"
      className={`${styles.iconBtn} ${variantMap[variant]} ${sizeMap[size]} ${className}`}
      onClick={onClick}
      disabled={disabled}
      aria-label={ariaLabel}
    >
      <span className={styles.iconBtnIcon}>{icon}</span>
    </button>
  );
}

/* ---- Loading Spinner Component ---- */
export function Spinner({ size = 'md', className = '' }) {
  const sizeMap = { 
    xs: styles.spinnerXs, 
    sm: styles.spinnerSm, 
    md: styles.spinnerMd, 
    lg: styles.spinnerLg 
  };
  
  return (
    <div className={`${styles.spinner} ${sizeMap[size]} ${className}`}>
      <div className={styles.spinnerCircle} />
    </div>
  );
}

/* ---- Alert Component ---- */
export function Alert({ children, variant = 'info', dismissible = false, onDismiss, className = '' }) {
  const variantMap = {
    info: styles.alertInfo,
    success: styles.alertSuccess,
    warning: styles.alertWarning,
    danger: styles.alertDanger,
    luxury: styles.alertLuxury,
  };
  
  return (
    <div className={`${styles.alert} ${variantMap[variant]} ${className}`}>
      <div className={styles.alertContent}>
        {children}
      </div>
      {dismissible && (
        <button 
          className={styles.alertClose} 
          onClick={onDismiss}
          aria-label="Dismiss alert"
        >
          ×
        </button>
      )}
    </div>
  );
}

/* ---- Tooltip Component ---- */
export function Tooltip({ children, content, position = 'top' }) {
  const [visible, setVisible] = useState(false);
  
  return (
    <div 
      className={styles.tooltipWrapper}
      onMouseEnter={() => setVisible(true)}
      onMouseLeave={() => setVisible(false)}
    >
      {children}
      {visible && (
        <div className={`${styles.tooltip} ${styles[`tooltip${position.charAt(0).toUpperCase() + position.slice(1)}`]}`}>
          {content}
        </div>
      )}
    </div>
  );
}

/* ---- Progress Ring Component ---- */
export function ProgressRing({ value, size = 120, strokeWidth = 8, color = '#4d8b5c' }) {
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  const offset = circumference - (value / 100) * circumference;
  
  return (
    <div className={styles.progressRing} style={{ width: size, height: size }}>
      <svg width={size} height={size}>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke="#e5e7eb"
          strokeWidth={strokeWidth}
          fill="none"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={color}
          strokeWidth={strokeWidth}
          fill="none"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          className={styles.progressRingCircle}
        />
      </svg>
      <div className={styles.progressRingText}>
        {Math.round(value)}%
      </div>
    </div>
  );
}
