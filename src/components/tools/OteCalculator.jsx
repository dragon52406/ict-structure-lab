import { useMemo, useState } from 'react';
import { AlertTriangle, ArrowDownRight, ArrowUpRight, BarChart3, Check, Copy, Info } from 'lucide-react';

const fmt = (n) =>
  Number.isFinite(n)
    ? n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 4 })
    : '—';

function OteViz({ low, high, dir, levels }) {
  const W = 760;
  const H = 244;
  const padL = 44;
  const padR = 44;
  const plotW = W - padL - padR;
  const barY = 96;
  const barH = 64;
  const range = high - low;
  const x = (v) => padL + ((v - low) / range) * plotW;
  const eq = levels.eq;
  const active = dir === 'long' ? levels.long : levels.short;
  const inactive = dir === 'long' ? levels.short : levels.long;

  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`处理区间 ${fmt(low)} 到 ${fmt(high)}，${dir === 'long' ? '做多' : '做空'} OTE 区间`} className="ote-svg">
      <defs>
        <pattern id="ote-grid" width="36" height="36" patternUnits="userSpaceOnUse">
          <path d="M 36 0 L 0 0 0 36" fill="none" stroke="rgba(237,244,239,0.04)" strokeWidth="1" />
        </pattern>
        <linearGradient id="ote-premium" x1="1" x2="0" y1="0" y2="0">
          <stop offset="0%" stopColor="#f07b6b" stopOpacity="0.24" />
          <stop offset="100%" stopColor="#f07b6b" stopOpacity="0.07" />
        </linearGradient>
        <linearGradient id="ote-discount" x1="0" x2="1" y1="0" y2="0">
          <stop offset="0%" stopColor="#4fd1a5" stopOpacity="0.24" />
          <stop offset="100%" stopColor="#4fd1a5" stopOpacity="0.07" />
        </linearGradient>
      </defs>
      <rect width={W} height={H} rx="14" fill="#0c1b16" />
      <rect x="0" y="0" width={W} height={H} fill="url(#ote-grid)" />

      <text x={padL} y="74" fontSize="11.5" fontWeight="700" fill="#4fd1a5">
        折价区 Discount · 做多关注
      </text>
      <text x={padL + plotW / 2} y="74" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#edf4ef">
        0.5 均衡 {fmt(eq)}
      </text>
      <text x={W - padR} y="74" textAnchor="end" fontSize="11.5" fontWeight="700" fill="#f07b6b">
        溢价区 Premium · 做空关注
      </text>

      {/* range bar */}
      <rect x={padL} y={barY} width={x(eq) - padL} height={barH} fill="url(#ote-discount)" />
      <rect x={x(eq)} y={barY} width={W - padR - x(eq)} height={barH} fill="url(#ote-premium)" />
      <rect x={padL} y={barY} width={plotW} height={barH} fill="none" stroke="rgba(237,244,239,0.22)" />

      {/* inactive OTE band */}
      <rect
        x={x(inactive.lower)}
        y={barY}
        width={Math.max(2, x(inactive.upper) - x(inactive.lower))}
        height={barH}
        fill="rgba(237,244,239,0.04)"
        stroke="rgba(237,244,239,0.25)"
        strokeDasharray="4 4"
      />
      <text
        x={(x(inactive.lower) + x(inactive.upper)) / 2}
        y={barY + barH / 2 + 4}
        textAnchor="middle"
        fontSize="10.5"
        fill="#8aa398"
      >
        {dir === 'long' ? '空头 OTE' : '多头 OTE'}
      </text>

      {/* active OTE band */}
      <rect
        x={x(active.lower)}
        y={barY - 4}
        width={Math.max(4, x(active.upper) - x(active.lower))}
        height={barH + 8}
        rx="3"
        fill="#e6b455"
        fillOpacity="0.24"
        stroke="#e6b455"
        strokeWidth="1.4"
      />
      <line x1={x(active.mid)} x2={x(active.mid)} y1={barY - 4} y2={barY + barH + 4} stroke="#e6b455" strokeWidth="1.8" strokeDasharray="4 3" />
      <text
        x={(x(active.lower) + x(active.upper)) / 2}
        y={barY + 24}
        textAnchor="middle"
        fontSize="11.5"
        fontWeight="700"
        fill="#e6b455"
        stroke="#0c1b16"
        strokeWidth="3"
        paintOrder="stroke"
      >
        {dir === 'long' ? '做多 OTE 区' : '做空 OTE 区'}
      </text>
      <text
        x={(x(active.lower) + x(active.upper)) / 2}
        y={barY + 43}
        textAnchor="middle"
        fontSize="10.5"
        fill="#f2d391"
        stroke="#0c1b16"
        strokeWidth="3"
        paintOrder="stroke"
      >
        0.62 – 0.79 回撤
      </text>

      {/* equilibrium line */}
      <line x1={x(eq)} x2={x(eq)} y1={barY - 8} y2={barY + barH + 8} stroke="#edf4ef" strokeWidth="1.3" strokeDasharray="5 4" opacity="0.8" />

      {/* low / high labels */}
      <text x={padL} y={barY + barH + 24} fontSize="11" fontWeight="600" fill="#8aa398">
        摆动低点 {fmt(low)}
      </text>
      <text x={W - padR} y={barY + barH + 24} textAnchor="end" fontSize="11" fontWeight="600" fill="#8aa398">
        摆动高点 {fmt(high)}
      </text>

      {/* active fib ticks */}
      {[
        { r: '0.62', v: active.r62 },
        { r: '0.705', v: active.mid },
        { r: '0.79', v: active.r79 },
      ].map((t) => (
        <g key={t.r}>
          <line x1={x(t.v)} x2={x(t.v)} y1={barY + barH + 4} y2={barY + barH + 30} stroke="#e6b455" strokeWidth="1" />
          <circle cx={x(t.v)} cy={barY + barH + 4} r="2.6" fill="#e6b455" />
          <text x={x(t.v)} y={barY + barH + 46} textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#e6b455">
            {t.r}
          </text>
          <text x={x(t.v)} y={barY + barH + 60} textAnchor="middle" fontSize="10.5" fill="#d9e4dd">
            {fmt(t.v)}
          </text>
        </g>
      ))}

      <text x={W / 2} y={H - 10} textAnchor="middle" fontSize="10" fill="#8aa398">
        示意图：做多 OTE 位于折价区，做空 OTE 位于溢价区；0.705 为 0.62–0.79 带的中点。
      </text>
    </svg>
  );
}

export default function OteCalculator() {
  const [low, setLow] = useState(100);
  const [high, setHigh] = useState(120);
  const [dir, setDir] = useState('long');
  const [copied, setCopied] = useState(false);

  const levels = useMemo(() => {
    const lo = Number(low);
    const hi = Number(high);
    if (!Number.isFinite(lo) || !Number.isFinite(hi) || hi <= lo) return null;
    const range = hi - lo;
    const eq = (hi + lo) / 2;
    const long = {
      lower: hi - 0.79 * range,
      upper: hi - 0.62 * range,
      r62: hi - 0.62 * range,
      mid: hi - 0.705 * range,
      r79: hi - 0.79 * range,
    };
    const short = {
      lower: lo + 0.62 * range,
      upper: lo + 0.79 * range,
      r62: lo + 0.62 * range,
      mid: lo + 0.705 * range,
      r79: lo + 0.79 * range,
    };
    return { range, eq, long, short };
  }, [low, high]);

  const active = levels ? (dir === 'long' ? levels.long : levels.short) : null;

  const copy = async () => {
    if (!levels || !active) return;
    const lines = [
      `处理区间：${fmt(low)} – ${fmt(high)}`,
      `均衡 Equilibrium (0.5)：${fmt(levels.eq)}`,
      `做多 OTE（0.62–0.79）：${fmt(levels.long.lower)} – ${fmt(levels.long.upper)}，0.705 = ${fmt(levels.long.mid)}`,
      `做空 OTE（0.62–0.79）：${fmt(levels.short.lower)} – ${fmt(levels.short.upper)}，0.705 = ${fmt(levels.short.mid)}`,
      '提示：OTE 只是位置过滤器，仍需 FVG/OB 与结构确认。',
    ];
    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="tool-panel">
      <div className="tool-head">
        <div className="tool-head-icon">
          <BarChart3 size={22} />
        </div>
        <div>
          <span className="eyebrow">DEALING RANGE · OTE</span>
          <h2>OTE 计算器</h2>
          <p>输入一个处理区间的摆动低点与摆动高点，即时得到均衡线、折价/溢价区，以及做多与做空两个方向的 OTE（0.62–0.79）回撤带。</p>
        </div>
      </div>

      <div className="ote-top">
        <div className="ote-inputs">
          <div className="form-row">
            <label htmlFor="ote-low">摆动低点 · Swing Low</label>
            <input id="ote-low" type="number" step="any" value={low} onChange={(e) => setLow(e.target.value === '' ? '' : Number(e.target.value))} />
          </div>
          <div className="form-row">
            <label htmlFor="ote-high">摆动高点 · Swing High</label>
            <input id="ote-high" type="number" step="any" value={high} onChange={(e) => setHigh(e.target.value === '' ? '' : Number(e.target.value))} />
          </div>
          <div className="ote-dir">
            <span>我想看的方向</span>
            <div className="ote-dir-tabs" role="tablist" aria-label="选择交易方向">
              <button type="button" role="tab" aria-selected={dir === 'long'} className={dir === 'long' ? 'active long' : ''} onClick={() => setDir('long')}>
                <ArrowUpRight size={15} /> 做多 Long
              </button>
              <button type="button" role="tab" aria-selected={dir === 'short'} className={dir === 'short' ? 'active short' : ''} onClick={() => setDir('short')}>
                <ArrowDownRight size={15} /> 做空 Short
              </button>
            </div>
          </div>
          <button type="button" className="btn btn-dark btn-sm ote-copy" onClick={copy} disabled={!levels}>
            {copied ? <Check size={15} /> : <Copy size={15} />} {copied ? '已复制全部价位' : '复制全部关键价位'}
          </button>
        </div>

        <div className="ote-viz-wrap">
          {levels ? (
            <OteViz low={Number(low)} high={Number(high)} dir={dir} levels={levels} />
          ) : (
            <div className="tool-error">
              <AlertTriangle size={18} /> 摆动高点必须大于摆动低点，请检查输入。
            </div>
          )}
        </div>
      </div>

      {levels && active && (
        <>
          <div className="ote-cards">
            <div className="ote-card">
              <span>处理区间 · Dealing Range</span>
              <strong>
                {fmt(low)} – {fmt(high)}
              </strong>
              <em>区间宽度 {fmt(levels.range)}</em>
            </div>
            <div className="ote-card">
              <span>均衡 · 0.5 Equilibrium</span>
              <strong>{fmt(levels.eq)}</strong>
              <em>上方溢价 · 下方折价</em>
            </div>
            <div className="ote-card highlight">
              <span>{dir === 'long' ? '做多 OTE 关注带 · 折价区' : '做空 OTE 关注带 · 溢价区'}</span>
              <strong>
                {fmt(active.lower)} – {fmt(active.upper)}
              </strong>
              <em>
                0.62 = {fmt(active.r62)} · 0.79 = {fmt(active.r79)}
              </em>
            </div>
            <div className="ote-card">
              <span>OTE 中轴 · 0.705</span>
              <strong>{fmt(active.mid)}</strong>
              <em>中轴只是参考，不是神奇数字</em>
            </div>
          </div>

          <div className="ote-tables">
            <div className={`ote-table-card ${dir === 'long' ? 'active' : ''}`}>
              <div className="otc-head">
                <span className="otc-tag long">LONG</span>
                <h3>做多 OTE（回撤到折价区）</h3>
              </div>
              <table>
                <tbody>
                  <tr>
                    <td>0.62 回撤</td>
                    <td className="mono">{fmt(levels.long.r62)}</td>
                  </tr>
                  <tr>
                    <td>0.62–0.79 关注带</td>
                    <td className="mono">
                      {fmt(levels.long.lower)} – {fmt(levels.long.upper)}
                    </td>
                  </tr>
                  <tr>
                    <td>0.705 中轴</td>
                    <td className="mono">{fmt(levels.long.mid)}</td>
                  </tr>
                  <tr>
                    <td>失效参考</td>
                    <td>实体收盘跌破摆动低点 {fmt(low)}（或结构失效）</td>
                  </tr>
                  <tr>
                    <td>止损参考</td>
                    <td>摆动低点 {fmt(low)} 下方（按结构留缓冲）</td>
                  </tr>
                  <tr>
                    <td>目标参考</td>
                    <td>对侧流动性 / 摆动高点 {fmt(high)} 上方</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <div className={`ote-table-card ${dir === 'short' ? 'active' : ''}`}>
              <div className="otc-head">
                <span className="otc-tag short">SHORT</span>
                <h3>做空 OTE（反弹到溢价区）</h3>
              </div>
              <table>
                <tbody>
                  <tr>
                    <td>0.62 回撤</td>
                    <td className="mono">{fmt(levels.short.r62)}</td>
                  </tr>
                  <tr>
                    <td>0.62–0.79 关注带</td>
                    <td className="mono">
                      {fmt(levels.short.lower)} – {fmt(levels.short.upper)}
                    </td>
                  </tr>
                  <tr>
                    <td>0.705 中轴</td>
                    <td className="mono">{fmt(levels.short.mid)}</td>
                  </tr>
                  <tr>
                    <td>失效参考</td>
                    <td>实体收盘涨过摆动高点 {fmt(high)}（或结构失效）</td>
                  </tr>
                  <tr>
                    <td>止损参考</td>
                    <td>摆动高点 {fmt(high)} 上方（按结构留缓冲）</td>
                  </tr>
                  <tr>
                    <td>目标参考</td>
                    <td>对侧流动性 / 摆动低点 {fmt(low)} 下方</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      <div className="tool-tip">
        <Info size={15} />
        <span>
          <strong>怎么用：</strong>OTE 只回答“在哪里看”。做多时，在折价区的 OTE 带内寻找 FVG/OB 与看涨结构确认；做空镜像。强趋势可能根本不给 0.62 回撤，此时不要追单，也不要把 OTE 当作必然反转位。
        </span>
      </div>
    </div>
  );
}
