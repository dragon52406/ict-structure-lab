import { useEffect, useRef, useState } from 'react';
import {
  Activity,
  BookOpen,
  Clock,
  Compass,
  Crosshair,
  FlaskConical,
  Layers,
  ShieldCheck,
  Waves,
} from 'lucide-react';

const ICON_MAP = {
  Compass,
  Waves,
  Activity,
  Layers,
  Clock,
  Crosshair,
  ShieldCheck,
  FlaskConical,
  BookOpen,
};

export function ChapterIcon({ name, size = 20, strokeWidth = 1.8 }) {
  const Icon = ICON_MAP[name] || BookOpen;
  return <Icon size={size} strokeWidth={strokeWidth} aria-hidden="true" />;
}

/** Renders **bold** inside a string without pulling in a markdown library. */
export function RichText({ text }) {
  const parts = String(text).split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, i) =>
    part.startsWith('**') && part.endsWith('**') ? <strong key={i}>{part.slice(2, -2)}</strong> : <span key={i}>{part}</span>,
  );
}

export function Reveal({ children, className = '', delay = 0, as: Tag = 'div' }) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    if (typeof IntersectionObserver === 'undefined') {
      setVisible(true);
      return undefined;
    }
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setVisible(true);
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: '0px 0px -40px 0px' },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <Tag
      ref={ref}
      className={`reveal ${visible ? 'is-visible' : ''} ${className}`}
      style={delay ? { transitionDelay: `${delay}ms` } : undefined}
    >
      {children}
    </Tag>
  );
}

export function SectionHead({ kicker, title, titleEn, desc, light = false, align = 'left' }) {
  return (
    <div className={`section-head ${light ? 'section-head-light' : ''} ${align === 'center' ? 'center' : ''}`}>
      {kicker && <span className="eyebrow">{kicker}</span>}
      <h2 className="section-title">{title}</h2>
      {titleEn && <span className="section-title-en">{titleEn}</span>}
      {desc && <p className="section-desc">{desc}</p>}
    </div>
  );
}

export function ProgressRing({ value = 0, size = 56, stroke = 5, color = '#0f6b4d', track = 'rgba(15,43,33,0.1)', label }) {
  const clamped = Math.max(0, Math.min(100, value));
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const dash = (clamped / 100) * c;
  return (
    <span className="progress-ring" style={{ width: size, height: size }} role="img" aria-label={label || `完成度 ${Math.round(clamped)}%`}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={track} strokeWidth={stroke} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={`${dash} ${c - dash}`}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
      </svg>
      <span className="progress-ring-label">{Math.round(clamped)}%</span>
    </span>
  );
}

export function LevelBadge({ level }) {
  const cls = level === '入门' ? 'level-beginner' : level === '进阶' ? 'level-intermediate' : 'level-practical';
  return <span className={`badge-level ${cls}`}>{level}</span>;
}

export function Stat({ value, label, sub }) {
  return (
    <div className="stat">
      <strong className="stat-value">{value}</strong>
      <span className="stat-label">{label}</span>
      {sub && <span className="stat-sub">{sub}</span>}
    </div>
  );
}
