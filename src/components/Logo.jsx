import { Link } from 'react-router-dom';

export default function Logo({ light = false }) {
  return (
    <Link to="/" className={`brand ${light ? 'brand-light' : ''}`} aria-label="ICT 结构研习社 · 首页">
      <span className="brand-mark" aria-hidden="true">
        <svg viewBox="0 0 40 40" width="38" height="38" fill="none">
          <rect x="1" y="1" width="38" height="38" rx="11" fill="currentColor" />
          <path d="M9 27.5 L15 22 L20 24.5 L26.5 15.5 L31.5 11" stroke="var(--brand-mark-line, #e6b455)" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M11.5 14.5 V22.5" stroke="var(--brand-mark-candle, #f7f4ec)" strokeWidth="1.8" strokeLinecap="round" />
          <rect x="9.6" y="16.3" width="3.8" height="4.6" rx="0.7" fill="var(--brand-mark-candle, #f7f4ec)" />
          <path d="M18.5 10 V18.5" stroke="var(--brand-mark-line, #e6b455)" strokeWidth="1.8" strokeLinecap="round" />
          <rect x="16.6" y="12" width="3.8" height="4.8" rx="0.7" fill="var(--brand-mark-line, #e6b455)" />
          <path d="M25.5 22.5 V31" stroke="var(--brand-mark-candle, #f7f4ec)" strokeWidth="1.8" strokeLinecap="round" />
          <rect x="23.6" y="25.3" width="3.8" height="3.6" rx="0.7" fill="var(--brand-mark-candle, #f7f4ec)" />
        </svg>
      </span>
      <span className="brand-text">
        <strong>ICT 结构研习社</strong>
        <em>ICT STRUCTURE LAB</em>
      </span>
    </Link>
  );
}
