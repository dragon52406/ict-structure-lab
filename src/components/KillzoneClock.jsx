import { useEffect, useMemo, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import {
  SESSION_WINDOWS,
  WINDOW_TYPES,
  formatCountdown,
  formatHM,
  formatHMS,
  formatLocalDate,
  formatLocalHM,
  formatLocalTime,
  formatNYDate,
  getLocalZoneInfo,
  getNYParts,
  getSessionState,
  getWindowLocalTimes,
  isMarketOpenNY,
  isWindowActive,
  nyOffsetMinutes,
  nyWallTimeToDate,
} from '../lib/time.js';

const TYPE_ORDER = ['killzone', 'silver', 'macro'];
const TICKS = [0, 3, 6, 9, 12, 15, 18, 21, 24];

const TL_LABELS = {
  asia: '亚洲',
  london: '伦敦开盘',
  'ny-am': '纽约 AM',
  'london-close': '伦敦收盘',
  'ny-pm': '纽约 PM',
  'sb-london': '伦敦',
  'sb-am': '纽约 AM',
  'sb-pm': '纽约 PM',
  'macro-l1': 'L1',
  'macro-l2': 'L2',
  'macro-ny1': 'NY1',
  'macro-ny2': 'NY2',
  'macro-ny3': 'NY3',
  'macro-lunch': '午间',
  'macro-pm': '午后',
  'macro-last': '尾盘',
};

function nextStartDate(p, next) {
  let start = nyWallTimeToDate(p.year, p.month, p.day, next.start);
  if (start.getTime() <= Date.now()) {
    const tomorrow = new Date(Date.UTC(p.year, p.month - 1, p.day + 1));
    start = nyWallTimeToDate(tomorrow.getUTCFullYear(), tomorrow.getUTCMonth() + 1, tomorrow.getUTCDate(), next.start);
  }
  return start;
}

function localRange(win, p, now) {
  const { start, end } = getWindowLocalTimes(win, p);
  const sameAsToday = start.toDateString() === now.toDateString();
  const endNextDay = end.toDateString() !== start.toDateString();
  return `${sameAsToday ? '' : `${formatLocalDate(start)} `}${formatLocalHM(start)} – ${formatLocalHM(end)}${endNextDay ? ' (+1)' : ''}`;
}

export default function KillzoneClock({ compact = false }) {
  const [now, setNow] = useState(() => new Date());
  const [filter, setFilter] = useState('all');
  const [travel, setTravel] = useState(null);

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  const p = useMemo(() => getNYParts(now), [now]);
  const localZone = useMemo(() => getLocalZoneInfo(now), [now]);
  const offset = nyOffsetMinutes(now);
  const offsetLabel = `UTC${offset < 0 ? '-' : '+'}${String(Math.floor(Math.abs(offset) / 60)).padStart(2, '0')}:${String(Math.abs(offset) % 60).padStart(2, '0')}`;
  const isPreview = travel !== null;
  const viewMinute = isPreview ? travel : p.minutes;
  const marketOpen = isMarketOpenNY(p);
  const { active, next } = useMemo(() => getSessionState(viewMinute), [viewMinute]);
  const activeIds = useMemo(() => new Set(active.map((w) => w.id)), [active]);

  const visibleWindows = useMemo(() => {
    return SESSION_WINDOWS.filter((w) => filter === 'all' || w.type === filter).slice().sort((a, b) => a.start - b.start);
  }, [filter]);

  let nextCountdown = '00:00:00';
  if (next) {
    if (isPreview) {
      nextCountdown = formatCountdown(next.diff * 60000);
    } else {
      const ms = Math.max(0, nextStartDate(p, next).getTime() - now.getTime());
      nextCountdown = formatCountdown(ms);
    }
  }

  const counts = useMemo(() => {
    const c = { all: SESSION_WINDOWS.length, killzone: 0, silver: 0, macro: 0 };
    SESSION_WINDOWS.forEach((w) => {
      c[w.type] += 1;
    });
    return c;
  }, []);

  return (
    <section className={`kz ${compact ? 'kz-compact' : ''}`} aria-label="ICT 时段时钟">
      <div className="kz-top">
        <div className="kz-clock-main">
          <span className="kz-label">纽约时间 · America/New_York</span>
          <div className="kz-time">
            {formatHMS(now)} <span>{p.tzName}</span>
          </div>
          <span className="kz-date">
            {formatNYDate(now)} · {offsetLabel} · {marketOpen ? '交易周进行中' : '周末休市（周日 18:00 ET 后重新开盘）'}
          </span>
        </div>
        <div className="kz-clock-side">
          <div className="kz-local">
            <span>你的本地时间</span>
            <strong>{formatLocalTime(now)}</strong>
            <em>
              {localZone.zone} · {localZone.offsetLabel}
            </em>
          </div>
          <div className={`kz-market-pill ${marketOpen ? 'open' : 'closed'}`}>
            <span className="live-dot" />
            {marketOpen ? '市场交易周' : '周末休市'}
          </div>
        </div>
      </div>

      {!compact && (
        <div className="kz-travel">
          <div className="kz-travel-label">
            <span className="kz-travel-title">时间旅行预览</span>
            <span className="kz-travel-sub">拖动查看任意纽约时刻的活跃窗口；不影响真实时钟。</span>
          </div>
          <div className="kz-travel-controls">
            <input
              type="range"
              min="0"
              max="1435"
              step="5"
              value={isPreview ? travel : p.minutes}
              onChange={(e) => setTravel(Number(e.target.value))}
              aria-label="预览纽约时间（分钟）"
            />
            <span className={`kz-travel-value ${isPreview ? 'preview' : ''}`}>
              {isPreview ? `预览 ${formatHM(travel)} ET` : `实时 ${formatHM(p.minutes)} ET`}
            </span>
            {isPreview && (
              <button type="button" className="btn btn-xs btn-outline-light" onClick={() => setTravel(null)}>
                <RotateCcw size={13} /> 回到现在
              </button>
            )}
          </div>
        </div>
      )}

      <div className="kz-strip">
        <div className="kz-active">
          <span className="kz-strip-label">{isPreview ? `预览 ${formatHM(viewMinute)} ET 的活跃窗口` : '此刻活跃窗口'}</span>
          <div className="kz-chips">
            {active.length === 0 && <span className="kz-empty">无活跃窗口 — 耐心等待下一个检查点</span>}
            {active.map((w) => (
              <span key={w.id} className="kz-chip" style={{ '--chip': WINDOW_TYPES[w.type].color }}>
                <span className="kz-chip-dot" />
                {w.name}
                <em>{WINDOW_TYPES[w.type].short}</em>
              </span>
            ))}
          </div>
        </div>
        {next && (
          <div className="kz-next">
            <div>
              <span>下一个窗口</span>
              <strong>{next.name}</strong>
              <em>
                {formatHM(next.start)}–{formatHM(next.end)} ET · {WINDOW_TYPES[next.type].short}
              </em>
            </div>
            <code>{nextCountdown}</code>
          </div>
        )}
      </div>

      <div className="kz-timeline-scroll">
        <div className="kz-timeline" role="img" aria-label="纽约时间 24 小时窗口分布图">
          <div className="kz-tl-row kz-tl-head">
            <div className="kz-tl-label">24H · 纽约</div>
            <div className="kz-tl-track">
              {TICKS.slice(0, -1).map((t) => (
                <span key={t} className="kz-tl-tick" style={{ left: `${(t / 1440) * 100}%` }}>
                  {String(t).padStart(2, '0')}:00
                </span>
              ))}
            </div>
          </div>
          {TYPE_ORDER.map((type, typeIdx) => {
            const rows = SESSION_WINDOWS.filter((w) => w.type === type);
            const meta = WINDOW_TYPES[type];
            return (
              <div className={`kz-tl-row ${filter !== 'all' && filter !== type ? 'dimmed' : ''}`} key={type}>
                <div className="kz-tl-label" style={{ color: meta.color }}>
                  <span className="kz-tl-dot" style={{ background: meta.color }} />
                  {meta.short}
                </div>
                <div className="kz-tl-track">
                  {rows.map((w) => (
                    <div
                      key={w.id}
                      className={`kz-block ${activeIds.has(w.id) ? 'is-now' : ''}`}
                      style={{
                        left: `${(w.start / 1440) * 100}%`,
                        width: `${((w.end - w.start) / 1440) * 100}%`,
                        '--block': meta.color,
                      }}
                      title={`${w.name}（${w.nameEn}） ${formatHM(w.start)}–${formatHM(w.end)} 纽约时间`}
                    >
                      {w.type !== 'macro' && <span>{TL_LABELS[w.id] || ''}</span>}
                    </div>
                  ))}
                  <div className="kz-now-line" style={{ left: `${(viewMinute / 1440) * 100}%` }}>
                    {typeIdx === 0 && <span>{formatHM(viewMinute)}</span>}
                  </div>
                </div>
              </div>
            );
          })}
          <div className="kz-tl-row kz-tl-foot">
            <div className="kz-tl-label" />
            <div className="kz-tl-track">
              {TICKS.map((t) => (
                <span key={t} className="kz-tl-foot-tick" style={{ left: `${(t / 1440) * 100}%` }}>
                  {String(t).padStart(2, '0')}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>

      {!compact && (
        <>
          <div className="kz-filter-bar">
            <div className="kz-filters" role="tablist" aria-label="按窗口类型筛选">
              {[
                { id: 'all', label: '全部窗口' },
                { id: 'killzone', label: 'Killzone' },
                { id: 'silver', label: 'Silver Bullet' },
                { id: 'macro', label: 'Macro' },
              ].map((f) => (
                <button
                  key={f.id}
                  type="button"
                  role="tab"
                  aria-selected={filter === f.id}
                  className={`kz-filter ${filter === f.id ? 'active' : ''}`}
                  onClick={() => setFilter(f.id)}
                >
                  {f.label} <span>{counts[f.id]}</span>
                </button>
              ))}
            </div>
            <span className="kz-count">显示 {visibleWindows.length} 个窗口</span>
          </div>

          <div className="kz-table-wrap">
            <table className="kz-table">
              <thead>
                <tr>
                  <th>窗口</th>
                  <th>纽约时间 (ET)</th>
                  <th>你的本地时间</th>
                  <th>当前状态</th>
                  <th>作用与备注</th>
                </tr>
              </thead>
              <tbody>
                {visibleWindows.map((w) => {
                  const isActive = isWindowActive(w, viewMinute);
                  const isDone = !isActive && viewMinute >= w.end;
                  const meta = WINDOW_TYPES[w.type];
                  return (
                    <tr key={w.id} className={isActive ? 'is-active' : ''}>
                      <td>
                        <div className="kz-name">
                          <span className="kz-tl-dot" style={{ background: meta.color }} />
                          <div>
                            <strong>{w.name}</strong>
                            <em>{w.nameEn}</em>
                          </div>
                        </div>
                      </td>
                      <td className="mono">
                        {formatHM(w.start)} – {formatHM(w.end)}
                      </td>
                      <td className="mono kz-local-cell">{localRange(w, p, now)}</td>
                      <td>
                        {isActive ? (
                          <span className="kz-state now">进行中</span>
                        ) : isDone ? (
                          <span className="kz-state done">已结束</span>
                        ) : (
                          <span className="kz-state soon">未开始</span>
                        )}
                      </td>
                      <td className="kz-role">{w.role}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </>
      )}

      <p className="kz-footnote">
        <strong>口径说明：</strong>所有窗口以纽约时间（America/New_York）为锚，自动处理 EST/EDT 夏令时。当前纽约为 {p.tzName}（{offsetLabel}）。不同 ICT
        教学来源对亚洲区间、纽约早盘与午盘窗口的起止时间略有差异；本工具采用一套固定基准，具体对照见课程《交易时段窗口：Killzones》。
        {compact && (
          <span className="kz-footnote-extra"> 时间旅行、筛选与本地时间换算在「交易台 → 时段时钟」中可用。</span>
        )}
      </p>
    </section>
  );
}
