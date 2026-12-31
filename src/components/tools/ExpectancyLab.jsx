import { useMemo, useState } from 'react';
import { AlertTriangle, CheckCircle2, Gauge, Info, RefreshCw, RotateCcw, TrendingDown, TrendingUp } from 'lucide-react';

const DEFAULTS = { balance: 10000, winRate: 45, avgWinR: 2, avgLossR: 1, riskPct: 1, trades: 200 };
const PATH_COUNT = 200;

function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function quantile(sorted, q) {
  if (!sorted.length) return 0;
  const pos = (sorted.length - 1) * q;
  const base = Math.floor(pos);
  const rest = pos - base;
  if (sorted[base + 1] !== undefined) return sorted[base] + rest * (sorted[base + 1] - sorted[base]);
  return sorted[base];
}

const fmtMoney = (n) =>
  Number.isFinite(n) ? n.toLocaleString('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }) : '—';
const fmtCompact = (n) => {
  if (!Number.isFinite(n)) return '—';
  if (n >= 1_000_000) return `$${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1000) return `$${(n / 1000).toFixed(n >= 10000 ? 0 : 1)}k`;
  return `$${Math.round(n)}`;
};

function simulate({ balance, winRate, avgWinR, avgLossR, riskPct, trades }, seed) {
  const p = winRate / 100;
  const winFactor = (riskPct / 100) * avgWinR;
  const lossFactor = Math.min(0.95, (riskPct / 100) * avgLossR);
  const paths = [];
  for (let i = 0; i < PATH_COUNT; i += 1) {
    const rng = mulberry32(seed + i * 7919 + 17);
    const arr = [balance];
    let eq = balance;
    let peak = balance;
    let maxDD = 0;
    for (let t = 0; t < trades; t += 1) {
      if (rng() < p) eq *= 1 + winFactor;
      else eq *= 1 - lossFactor;
      if (eq < 1) eq = 1;
      arr.push(eq);
      if (eq > peak) peak = eq;
      const dd = (peak - eq) / peak;
      if (dd > maxDD) maxDD = dd;
    }
    paths.push({ arr, final: eq, maxDD });
  }

  const bands = [];
  for (let t = 0; t <= trades; t += 1) {
    const vals = paths.map((pa) => pa.arr[t]).sort((a, b) => a - b);
    bands.push({ p10: quantile(vals, 0.1), p50: quantile(vals, 0.5), p90: quantile(vals, 0.9) });
  }
  const finals = paths.map((pa) => pa.final).sort((a, b) => a - b);
  const dds = paths.map((pa) => pa.maxDD).sort((a, b) => a - b);

  return {
    bands,
    expectancy: p * avgWinR - (1 - p) * avgLossR,
    breakeven: avgWinR + avgLossR > 0 ? avgLossR / (avgWinR + avgLossR) : 0.5,
    medianFinal: quantile(finals, 0.5),
    p5Final: quantile(finals, 0.05),
    p95Final: quantile(finals, 0.95),
    profitProb: finals.filter((v) => v > balance).length / PATH_COUNT,
    medianDD: quantile(dds, 0.5),
    p95DD: quantile(dds, 0.95),
    ruinProb: finals.filter((v) => v < balance * 0.5).length / PATH_COUNT,
  };
}

function EquityChart({ bands, balance, expectancy }) {
  const W = 760;
  const H = 340;
  const pad = { l: 58, r: 22, t: 24, b: 38 };
  const plotW = W - pad.l - pad.r;
  const plotH = H - pad.t - pad.b;
  const trades = bands.length - 1;
  const values = bands.flatMap((b) => [b.p10, b.p90]);
  let maxY = Math.max(...values, balance) * 1.05;
  let minY = Math.min(...values, balance * 0.9);
  minY = Math.max(0, minY * 0.96);
  if (maxY - minY < balance * 0.1) maxY = minY + balance * 0.1;
  const x = (t) => pad.l + (t / trades) * plotW;
  const y = (v) => pad.t + ((maxY - v) / (maxY - minY)) * plotH;
  const line = (key) => bands.map((b, t) => `${t === 0 ? 'M' : 'L'} ${x(t).toFixed(1)} ${y(b[key]).toFixed(1)}`).join(' ');
  const area = `${line('p90')} ${bands
    .slice()
    .reverse()
    .map((b, i) => `L ${x(trades - i).toFixed(1)} ${y(b.p10).toFixed(1)}`)
    .join(' ')} Z`;
  const yTicks = Array.from({ length: 5 }, (_, i) => minY + ((maxY - minY) * i) / 4);
  const xTicks = [0, 0.25, 0.5, 0.75, 1].map((r) => Math.round(trades * r));
  const positive = expectancy > 0;
  const lineColor = positive ? '#e6b455' : '#f07b6b';
  const bandColor = positive ? '#4fd1a5' : '#f07b6b';
  const last = bands[bands.length - 1];

  return (
    <div className="equity-chart">
      <div className="equity-legend">
        <span>
          <i style={{ background: lineColor }} /> 中位资金曲线（p50）
        </span>
        <span>
          <i className="band-swatch" style={{ background: bandColor }} /> 80% 模拟路径区间（p10–p90）
        </span>
        <span>
          <i className="dash-swatch" /> 初始权益
        </span>
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="200 条模拟权益曲线与 p10-p90 区间">
        <defs>
          <pattern id="eq-grid" width="38" height="38" patternUnits="userSpaceOnUse">
            <path d="M 38 0 L 0 0 0 38" fill="none" stroke="rgba(237,244,239,0.045)" strokeWidth="1" />
          </pattern>
        </defs>
        <rect width={W} height={H} rx="14" fill="#0c1b16" />
        <rect x={pad.l} y={pad.t} width={plotW} height={plotH} fill="url(#eq-grid)" />
        {yTicks.map((v, i) => (
          <g key={i}>
            <line x1={pad.l} x2={W - pad.r} y1={y(v)} y2={y(v)} stroke="rgba(237,244,239,0.07)" strokeWidth="1" />
            <text x={pad.l - 8} y={y(v) + 4} textAnchor="end" fontSize="10.5" fill="#8aa398">
              {fmtCompact(v)}
            </text>
          </g>
        ))}
        {xTicks.map((t, i) => (
          <text key={i} x={x(t)} y={H - 14} textAnchor={i === 0 ? 'start' : i === 4 ? 'end' : 'middle'} fontSize="10.5" fill="#8aa398">
            第 {t} 笔
          </text>
        ))}
        <line x1={pad.l} x2={W - pad.r} y1={y(balance)} y2={y(balance)} stroke="#8aa398" strokeWidth="1.2" strokeDasharray="5 5" opacity="0.7" />
        <path d={area} fill={bandColor} opacity="0.13" />
        <path d={line('p90')} fill="none" stroke={bandColor} strokeWidth="1" opacity="0.45" />
        <path d={line('p10')} fill="none" stroke={bandColor} strokeWidth="1" opacity="0.45" />
        <path d={line('p50')} fill="none" stroke={lineColor} strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx={x(trades)} cy={y(last.p50)} r="5" fill="#0c1b16" stroke={lineColor} strokeWidth="2.4" />
        <text
          x={x(trades) - 8}
          y={Math.max(pad.t + 14, y(last.p50) - 12)}
          textAnchor="end"
          fontSize="12"
          fontWeight="700"
          fill={lineColor}
          stroke="#0c1b16"
          strokeWidth="3"
          paintOrder="stroke"
        >
          中位 {fmtCompact(last.p50)}
        </text>
        <text x={pad.l + 6} y={pad.t + 16} fontSize="10.5" fill="#8aa398">
          200 条随机路径 · 每笔按当前权益的固定比例风险 · 结果仅为模拟
        </text>
      </svg>
    </div>
  );
}

export default function ExpectancyLab() {
  const [params, setParams] = useState(DEFAULTS);
  const [seed, setSeed] = useState(20261231);
  const sim = useMemo(() => simulate(params, seed), [params, seed]);

  const set = (key, value) => setParams((prev) => ({ ...prev, [key]: value }));
  const positive = sim.expectancy > 0;

  const insights = [];
  if (sim.expectancy <= 0) {
    insights.push({
      tone: 'bad',
      text: `当前期望值为 ${sim.expectancy.toFixed(2)}R：在这个胜率与盈亏比组合下，交易越多，长期越接近亏损。先改进规则（提高盈亏比或胜率），而不是加大仓位。`,
    });
  } else {
    insights.push({
      tone: 'good',
      text: `每笔期望值为 +${sim.expectancy.toFixed(2)}R。正期望并不意味着每笔都赚或没有回撤；请看下方回撤与最差 5% 情形。`,
    });
  }
  if (params.winRate / 100 < sim.breakeven) {
    insights.push({
      tone: 'warn',
      text: `你的胜率 ${params.winRate}% 低于盈亏平衡胜率 ${(sim.breakeven * 100).toFixed(1)}%。要盈利，要么提高平均盈利 R，要么降低平均亏损 R / 提高胜率。`,
    });
  }
  if (params.riskPct >= 2) {
    insights.push({
      tone: 'warn',
      text: `单笔风险 ${params.riskPct}% 偏高：连续亏损时回撤会迅速放大。常见教学区间为 0.25%–1%，新手建议从更低开始。`,
    });
  }
  if (sim.p95DD > 0.3) {
    insights.push({
      tone: 'warn',
      text: `95% 分位的最大回撤约为 ${(sim.p95DD * 100).toFixed(1)}%。问问自己：账户出现这种回撤时，你还能按规则执行吗？如果不能，就降低单笔风险。`,
    });
  }
  if (sim.ruinProb > 0.02) {
    insights.push({
      tone: 'bad',
      text: `在 200 条模拟路径中，约有 ${(sim.ruinProb * 100).toFixed(1)}% 的路径最终权益低于初始的一半。即使期望值为正，仓位过大也可能让“长期”到不了。`,
    });
  }

  return (
    <div className="tool-panel">
      <div className="tool-head">
        <div className="tool-head-icon">
          <Gauge size={22} />
        </div>
        <div>
          <span className="eyebrow">EXPECTANCY LAB</span>
          <h2>期望值实验室</h2>
          <p>输入你的胜率、平均盈亏 R 与单笔风险，模拟 200 条各 200 笔的交易路径，看看期望值、回撤与“破产风险”如何随参数变化。</p>
        </div>
      </div>

      <div className="lab-layout">
        <div className="lab-controls">
          <div className="lab-control">
            <label htmlFor="lab-balance">初始权益（USD）</label>
            <input id="lab-balance" type="number" min="100" step="500" value={params.balance} onChange={(e) => set('balance', Math.max(100, Number(e.target.value) || 100))} />
          </div>
          <div className="lab-control">
            <div className="lab-control-head">
              <label htmlFor="lab-wr">胜率 · Win Rate</label>
              <output>{params.winRate}%</output>
            </div>
            <input id="lab-wr" type="range" min="15" max="85" step="1" value={params.winRate} onChange={(e) => set('winRate', Number(e.target.value))} />
            <div className="lab-hint">盈亏平衡胜率：{(sim.breakeven * 100).toFixed(1)}%</div>
          </div>
          <div className="lab-control">
            <div className="lab-control-head">
              <label htmlFor="lab-winr">平均盈利 · Avg Win</label>
              <output>+{params.avgWinR.toFixed(1)}R</output>
            </div>
            <input id="lab-winr" type="range" min="0.5" max="5" step="0.1" value={params.avgWinR} onChange={(e) => set('avgWinR', Number(e.target.value))} />
          </div>
          <div className="lab-control">
            <div className="lab-control-head">
              <label htmlFor="lab-lossr">平均亏损 · Avg Loss</label>
              <output>-{params.avgLossR.toFixed(1)}R</output>
            </div>
            <input id="lab-lossr" type="range" min="0.3" max="2" step="0.1" value={params.avgLossR} onChange={(e) => set('avgLossR', Number(e.target.value))} />
          </div>
          <div className="lab-control">
            <div className="lab-control-head">
              <label htmlFor="lab-risk">单笔风险 · Risk per Trade</label>
              <output>{params.riskPct.toFixed(1)}%</output>
            </div>
            <input id="lab-risk" type="range" min="0.25" max="5" step="0.25" value={params.riskPct} onChange={(e) => set('riskPct', Number(e.target.value))} />
            <div className="quick-pills">
              {[0.25, 0.5, 1, 2].map((r) => (
                <button key={r} type="button" className={`quick-pill ${params.riskPct === r ? 'active' : ''}`} onClick={() => set('riskPct', r)}>
                  {r}%
                </button>
              ))}
            </div>
          </div>
          <div className="lab-control">
            <div className="lab-control-head">
              <label htmlFor="lab-trades">模拟交易笔数</label>
              <output>{params.trades} 笔</output>
            </div>
            <input id="lab-trades" type="range" min="50" max="500" step="25" value={params.trades} onChange={(e) => set('trades', Number(e.target.value))} />
          </div>
          <div className="lab-buttons">
            <button type="button" className="btn btn-dark btn-sm" onClick={() => setSeed((s) => s + 101)}>
              <RefreshCw size={14} /> 重新模拟
            </button>
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={() => {
                setParams(DEFAULTS);
                setSeed(20261231);
              }}
            >
              <RotateCcw size={14} /> 恢复默认
            </button>
          </div>
        </div>

        <div className="lab-results">
          <div className="lab-cards">
            <div className={`lab-card ${positive ? 'good' : 'bad'}`}>
              <span>每笔期望值 · Expectancy</span>
              <strong>
                {sim.expectancy >= 0 ? '+' : ''}
                {sim.expectancy.toFixed(2)}R
              </strong>
              <em>{positive ? <TrendingUp size={13} /> : <TrendingDown size={13} />} {positive ? '正期望（样本模拟）' : '负期望（样本模拟）'}</em>
            </div>
            <div className="lab-card">
              <span>中位最终权益 · Median</span>
              <strong>{fmtMoney(sim.medianFinal)}</strong>
              <em>初始 {fmtMoney(params.balance)}</em>
            </div>
            <div className="lab-card">
              <span>盈利概率 · P(final &gt; start)</span>
              <strong>{(sim.profitProb * 100).toFixed(1)}%</strong>
              <em>200 条路径中最终高于初始权益</em>
            </div>
            <div className="lab-card">
              <span>最大回撤中位数</span>
              <strong>{(sim.medianDD * 100).toFixed(1)}%</strong>
              <em>95% 分位：{(sim.p95DD * 100).toFixed(1)}%</em>
            </div>
          </div>

          <EquityChart bands={sim.bands} balance={params.balance} expectancy={sim.expectancy} />

          <div className="lab-range-row">
            <div>
              <span>最差 5% 路径的最终权益</span>
              <strong>{fmtMoney(sim.p5Final)}</strong>
            </div>
            <div>
              <span>最好 5% 路径的最终权益</span>
              <strong>{fmtMoney(sim.p95Final)}</strong>
            </div>
            <div>
              <span>权益腰斩概率（模拟）</span>
              <strong>{(sim.ruinProb * 100).toFixed(1)}%</strong>
            </div>
          </div>

          <div className="lab-insights">
            {insights.map((it, i) => (
              <div key={i} className={`lab-insight ${it.tone}`}>
                {it.tone === 'good' ? <CheckCircle2 size={16} /> : <AlertTriangle size={16} />}
                <span>{it.text}</span>
              </div>
            ))}
          </div>

          <div className="tool-tip">
            <Info size={15} />
            <span>
              <strong>模型假设：</strong>每笔交易独立，胜率与盈亏 R 固定，按当前权益的固定百分比计算风险，未计手续费、滑点与相关性。真实交易的连亏聚集、波动变化与执行偏差可能让结果更差。模拟仅用于建立直觉，不是收益预测。
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
