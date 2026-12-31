const C = {
  bull: '#4fd1a5',
  bear: '#f07b6b',
  gold: '#e6b455',
  blue: '#7db9e8',
  violet: '#b8a1e3',
  muted: '#8aa398',
  ink: '#08120e',
  white: '#edf4ef',
};

function mk(closes, opts = {}) {
  const { wick = 0.42, highs = {}, lows = {}, opens = {} } = opts;
  let prev = closes[0] - 0.2;
  return closes.map((close, i) => {
    const open = opens[i] ?? prev;
    const hi = highs[i] ?? Math.max(open, close) + wick * (0.72 + 0.2 * (i % 3));
    const lo = lows[i] ?? Math.min(open, close) - wick * (0.7 + 0.16 * ((i + 1) % 3));
    prev = close;
    return { o: open, h: Math.max(hi, open, close), l: Math.min(lo, open, close), c: close };
  });
}

const candles = mk(
  [
    108.5, 107, 105.8, 106.6, 105, 103.5, 102.2, 103, 101.4, 100.2, 98.8, 97.2, 98.6, 100.6, 102.6, 104, 103, 102.2,
    101.4, 101, 102.8, 104.8, 107, 109.4, 111.8, 110.8, 111.6, 113.2, 114.4, 115.1,
  ],
  {
    highs: { 7: 103.8, 12: 99.0, 22: 107.4 },
    lows: { 11: 95.8, 14: 100.2, 18: 100.8, 19: 99.5 },
    opens: { 13: 98.6, 14: 100.6 },
  },
);

const W = 620;
const H = 440;
const pad = { l: 30, r: 26, t: 28, b: 26 };
const n = candles.length;
const lo = 94.2;
const hi = 116.8;
const plotW = W - pad.l - pad.r;
const plotH = H - pad.t - pad.b;
const x = (v) => pad.l + ((v + 0.5) / n) * plotW;
const y = (v) => pad.t + ((hi - v) / (hi - lo)) * plotH;
const step = plotW / n;
const bw = Math.min(13, step * 0.56);

function Num({ cx, cy, num, color }) {
  return (
    <g className="hc-num">
      <circle cx={cx} cy={cy} r="12" fill={C.ink} stroke={color} strokeWidth="2" />
      <text x={cx} y={cy + 4} textAnchor="middle" fontSize="11.5" fontWeight="800" fill={color}>
        {num}
      </text>
    </g>
  );
}

export default function HeroChart() {
  const entryY = y(99.9);
  const sweepX = x(11);
  const sweepY = y(95.8);
  const mssX = x(14.6);
  const mssY = y(104.4);
  const entryX = x(19.6);
  const targetX = x(27.5);

  return (
    <div className="hero-chart-card">
      <div className="hero-chart-head">
        <div className="hero-chart-title">
          <span className="live-dot" />
          <span>STRUCTURE MAP</span>
          <span className="hc-sep">/</span>
          <span className="hc-muted">NQ · 15M · 教学示意</span>
        </div>
        <span className="hc-bias">BIAS · 看涨</span>
      </div>

      <div className="hero-chart-canvas">
        <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="ICT 看涨结构示意：扫荡卖方流动性、位移与市场结构转变、回踩公允价值缺口入场、目标买方流动性">
          <defs>
            <radialGradient id="hc-glow" cx="62%" cy="38%" r="65%">
              <stop offset="0%" stopColor="#1d5a44" stopOpacity="0.50" />
              <stop offset="55%" stopColor="#0d2b20" stopOpacity="0.15" />
              <stop offset="100%" stopColor="#08120e" stopOpacity="0" />
            </radialGradient>
            <pattern id="hc-grid" width="36" height="36" patternUnits="userSpaceOnUse">
              <path d="M 36 0 L 0 0 0 36" fill="none" stroke="rgba(255,255,255,0.045)" strokeWidth="1" />
            </pattern>
            <marker id="hc-arrow" viewBox="0 0 10 10" refX="7.5" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
              <path d="M 0 0 L 10 5 L 0 10 z" fill={C.gold} />
            </marker>
            <linearGradient id="hc-fvg" x1="0" x2="1" y1="0" y2="0">
              <stop offset="0%" stopColor={C.gold} stopOpacity="0.22" />
              <stop offset="100%" stopColor={C.gold} stopOpacity="0.07" />
            </linearGradient>
            <filter id="hc-shadow" x="-20%" y="-20%" width="140%" height="140%">
              <feDropShadow dx="0" dy="0" stdDeviation="5" floodColor="#e6b455" floodOpacity="0.45" />
            </filter>
          </defs>

          <rect width={W} height={H} fill="url(#hc-glow)" />
          <rect x={pad.l} y={pad.t} width={plotW} height={plotH} fill="url(#hc-grid)" rx="8" />

          {/* BSL / DOL line */}
          <line x1={pad.l} x2={W - pad.r} y1={y(112.4)} y2={y(112.4)} stroke={C.blue} strokeWidth="1.2" strokeDasharray="6 5" opacity="0.8" />
          <text x={W - pad.r - 4} y={y(112.4) - 8} textAnchor="end" fontSize="10.5" fontWeight="600" fill={C.blue} stroke={C.ink} strokeWidth="3" paintOrder="stroke">
            DOL · BSL 目标
          </text>

          {/* SSL line */}
          <line x1={pad.l} x2={x(15)} y1={y(97.8)} y2={y(97.8)} stroke={C.bear} strokeWidth="1.2" strokeDasharray="5 5" opacity="0.7" />
          <text x={pad.l + 6} y={y(97.8) - 8} fontSize="10.5" fontWeight="600" fill={C.bear} stroke={C.ink} strokeWidth="3" paintOrder="stroke">
            SSL 前低
          </text>

          {/* FVG zone */}
          <rect x={x(11.9)} y={y(100.25)} width={x(n - 0.6) - x(11.9)} height={y(99.0) - y(100.25)} fill="url(#hc-fvg)" stroke={C.gold} strokeOpacity="0.7" strokeWidth="1" strokeDasharray="4 4" rx="2" />
          <text x={x(20.4)} y={y(99.62)} fontSize="10.5" fontWeight="700" fill={C.gold} stroke={C.ink} strokeWidth="3" paintOrder="stroke">
            FVG · 回踩入场区
          </text>

          {/* entry marker line */}
          <line x1={x(12)} x2={x(n - 0.6)} y1={entryY} y2={entryY} stroke={C.gold} strokeWidth="1" strokeDasharray="2 4" opacity="0.6" />

          {/* path from entry to target */}
          <path
            d={`M ${x(20)} ${y(100.6)} C ${x(21.5)} ${y(103)}, ${x(22.5)} ${y(105.4)}, ${x(23.4)} ${y(108.4)} S ${x(25.5)} ${y(111.5)}, ${x(27.6)} ${y(113.4)}`}
            fill="none"
            stroke={C.gold}
            strokeWidth="2"
            strokeLinecap="round"
            strokeDasharray="5 6"
            markerEnd="url(#hc-arrow)"
            className="hc-path"
          />

          {/* candles */}
          {candles.map((k, i) => {
            const up = k.c >= k.o;
            const col = up ? C.bull : C.bear;
            const top = y(Math.max(k.o, k.c));
            const bottom = y(Math.min(k.o, k.c));
            return (
              <g key={i} className="hc-candle" style={{ animationDelay: `${i * 32}ms` }}>
                <line x1={x(i)} x2={x(i)} y1={y(k.h)} y2={y(k.l)} stroke={col} strokeWidth="1.4" opacity="0.95" />
                <rect x={x(i) - bw / 2} y={top} width={bw} height={Math.max(1.8, bottom - top)} rx="1.2" fill={col} opacity={up ? 0.96 : 0.92} />
              </g>
            );
          })}

          {/* entry pulse dot */}
          <circle cx={entryX} cy={entryY} r="5" fill={C.gold} filter="url(#hc-shadow)" className="hc-pulse" />
          <circle cx={entryX} cy={entryY} r="10" fill="none" stroke={C.gold} strokeWidth="1" opacity="0.5" className="hc-ping" />

          {/* numbered markers */}
          <Num cx={sweepX} cy={sweepY} num="1" color={C.bear} />
          <Num cx={mssX} cy={mssY} num="2" color={C.violet} />
          <Num cx={x(20.6)} cy={y(101.8)} num="3" color={C.gold} />
          <Num cx={targetX} cy={y(114.2)} num="4" color={C.blue} />

          {/* small inline annotations */}
          <text x={mssX + 20} y={mssY - 12} fontSize="11" fontWeight="700" fill={C.violet} stroke={C.ink} strokeWidth="3" paintOrder="stroke">
            位移 + MSS
          </text>
          <text x={pad.l + 4} y={H - 8} fontSize="9.5" fill={C.muted}>
            示意图，非真实行情 · 不构成任何交易建议
          </text>
        </svg>
      </div>

      <div className="hero-chart-legend">
        <div className="hc-legend-item">
          <span className="hc-legend-num" style={{ color: C.bear, borderColor: C.bear }}>1</span>
          <div>
            <strong>扫荡卖方流动性</strong>
            <span>SSL Sweep</span>
          </div>
        </div>
        <div className="hc-legend-item">
          <span className="hc-legend-num" style={{ color: C.violet, borderColor: C.violet }}>2</span>
          <div>
            <strong>位移 + 结构转变</strong>
            <span>Displacement + MSS</span>
          </div>
        </div>
        <div className="hc-legend-item">
          <span className="hc-legend-num" style={{ color: C.gold, borderColor: C.gold }}>3</span>
          <div>
            <strong>回踩 FVG 入场</strong>
            <span>Retest + Entry</span>
          </div>
        </div>
        <div className="hc-legend-item">
          <span className="hc-legend-num" style={{ color: C.blue, borderColor: C.blue }}>4</span>
          <div>
            <strong>目标买方流动性</strong>
            <span>Draw on Liquidity</span>
          </div>
        </div>
      </div>
    </div>
  );
}
