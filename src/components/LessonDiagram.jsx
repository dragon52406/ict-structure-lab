import { DIAGRAMS, DIAGRAM_NOTES, CHART_COLORS } from '../data/diagrams.js';

const C = CHART_COLORS;
const COLOR_MAP = {
  bull: C.bull,
  bear: C.bear,
  coral: C.bear,
  gold: C.gold,
  blue: C.blue,
  violet: C.violet,
  muted: C.muted,
  white: C.white,
  mint: C.bull,
};
const hex = (name) => COLOR_MAP[name] || name || C.muted;

const W = 760;
const H = 390;

function labelProps(color, size = 12, anchor = 'start', weight = 500) {
  return {
    fill: hex(color),
    fontSize: size,
    fontWeight: weight,
    textAnchor: anchor,
    stroke: C.ink,
    strokeWidth: 3,
    paintOrder: 'stroke',
    strokeLinejoin: 'round',
    className: 'dg-text',
  };
}

function CandleSpec({ spec }) {
  const pad = { l: 22, r: 22, t: 26, b: 36 };
  const candles = spec.candles;
  const n = candles.length;
  const cw = W - pad.l - pad.r;
  const ch = H - pad.t - pad.b;
  const domain = [];
  candles.forEach((k) => domain.push(k.h, k.l));
  (spec.lines || []).forEach((l) => domain.push(l.y));
  (spec.zones || []).forEach((z) => domain.push(z.fromY, z.toY));
  (spec.annotations || []).forEach((a) => domain.push(a.y));
  let lo = spec.yMin ?? Math.min(...domain);
  let hi = spec.yMax ?? Math.max(...domain);
  const spread = hi - lo || 1;
  if (spec.yMin == null) {
    lo -= spread * 0.07;
    hi += spread * 0.07;
  }

  const x = (v) => pad.l + ((v + 0.5) / n) * cw;
  const y = (v) => pad.t + ((hi - v) / (hi - lo)) * ch;
  const step = cw / n;
  const bodyW = Math.max(4, Math.min(18, step * 0.58));

  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={spec.title} className="dg-svg">
      <defs>
        <pattern id="dg-grid" width="38" height="38" patternUnits="userSpaceOnUse">
          <path d="M 38 0 L 0 0 0 38" fill="none" stroke="rgba(255,255,255,0.035)" strokeWidth="1" />
        </pattern>
      </defs>
      <rect x="0" y="0" width={W} height={H} fill={C.ink} />
      <rect x={pad.l} y={pad.t} width={cw} height={ch} fill="url(#dg-grid)" />
      {[0.25, 0.5, 0.75].map((t) => (
        <line
          key={t}
          x1={pad.l}
          x2={W - pad.r}
          y1={pad.t + ch * t}
          y2={pad.t + ch * t}
          stroke="rgba(255,255,255,0.06)"
          strokeWidth="1"
        />
      ))}

      {(spec.bands || []).map((b, i) => {
        const x1 = x(b.fromX);
        const x2 = x(b.toX);
        return (
          <g key={`band-${i}`}>
            <rect
              x={x1}
              y={pad.t}
              width={Math.max(0, x2 - x1)}
              height={ch}
              fill={hex(b.color)}
              opacity={b.opacity ?? 0.08}
            />
            {b.label && (
              <text x={(x1 + x2) / 2} y={pad.t + 15} {...labelProps(b.color, 11, 'middle', 600)}>
                {b.label}
              </text>
            )}
          </g>
        );
      })}

      {(spec.zones || []).map((z, i) => {
        const x1 = x(z.fromX);
        const x2 = x(z.toX);
        const y1 = y(Math.max(z.fromY, z.toY));
        const y2 = y(Math.min(z.fromY, z.toY));
        const col = hex(z.color);
        const zoneH = y2 - y1;
        const labelY = z.labelBelow ? y2 + 15 : zoneH < 24 ? y1 - 7 : y1 + 15;
        const labelX = z.labelAtX != null ? x(z.labelAtX) : x1 + 7;
        return (
          <g key={`zone-${i}`}>
            <rect
              x={x1}
              y={y1}
              width={Math.max(0, x2 - x1)}
              height={Math.max(1, zoneH)}
              fill={col}
              fillOpacity={z.opacity ?? 0.16}
              stroke={col}
              strokeOpacity="0.7"
              strokeWidth="1"
              strokeDasharray={z.solid ? undefined : '4 4'}
              rx="2"
            />
            {z.label && (
              <text x={labelX} y={labelY} {...labelProps(z.color, 11, 'start', 600)}>
                {z.label}
              </text>
            )}
          </g>
        );
      })}

      {(spec.lines || []).map((l, i) => {
        const x1 = x(l.fromX ?? -0.45);
        const x2 = x(l.toX ?? n - 0.55);
        const col = hex(l.color);
        const lx = l.labelX != null ? x(l.labelX) : x2 - 2;
        return (
          <g key={`line-${i}`}>
            <line
              x1={x1}
              x2={x2}
              y1={y(l.y)}
              y2={y(l.y)}
              stroke={col}
              strokeWidth="1.4"
              strokeDasharray={l.dash === false ? undefined : '6 5'}
              opacity="0.9"
            />
            {l.label && (
              <text
                x={l.labelX != null ? lx : lx}
                y={y(l.y) - 7}
                {...labelProps(l.color, 11, l.labelX != null ? 'start' : 'end', 600)}
              >
                {l.label}
              </text>
            )}
          </g>
        );
      })}

      {candles.map((k, i) => {
        const up = k.c >= k.o;
        const col = up ? C.bull : C.bear;
        const cx = x(i);
        const top = y(Math.max(k.o, k.c));
        const bottom = y(Math.min(k.o, k.c));
        const bh = Math.max(1.6, bottom - top);
        return (
          <g key={`candle-${i}`}>
            <line x1={cx} x2={cx} y1={y(k.h)} y2={y(k.l)} stroke={col} strokeWidth="1.5" opacity="0.95" />
            <rect
              x={cx - bodyW / 2}
              y={top}
              width={bodyW}
              height={bh}
              rx="1.4"
              fill={col}
              opacity={up ? 0.95 : 0.92}
            />
          </g>
        );
      })}

      {(spec.annotations || []).map((a, i) => (
        <text
          key={`ann-${i}`}
          x={x(a.x)}
          y={y(a.y)}
          {...labelProps(a.color || 'muted', a.size || 12, a.anchor || 'start', a.weight || 600)}
        >
          {a.text}
        </text>
      ))}

      {(spec.bands || []).length === 0 && spec.timeAxis && (
        <text x={pad.l} y={H - 10} {...labelProps('muted', 10)}>
          {spec.timeAxis}
        </text>
      )}
    </svg>
  );
}

/* ---------- 1. Sweep vs Break: two-panel schematic ---------- */

function MiniCandle({ cx, o, c, h, l, color, bw = 17 }) {
  const top = Math.min(o, c);
  const bottom = Math.max(o, c);
  return (
    <g>
      <line x1={cx} x2={cx} y1={h} y2={l} stroke={color} strokeWidth="1.6" />
      <rect x={cx - bw / 2} y={top} width={bw} height={Math.max(2, bottom - top)} rx="1.5" fill={color} />
    </g>
  );
}

function SweepBreakDiagram() {
  const left = [
    { x: 70, o: 158, c: 140, h: 150, l: 164, col: C.bull },
    { x: 110, o: 140, c: 122, h: 115, l: 145, col: C.bull },
    { x: 150, o: 122, c: 108, h: 101, l: 126, col: C.bull },
    { x: 190, o: 110, c: 122, h: 66, l: 126, col: C.bear },
    { x: 230, o: 122, c: 143, h: 116, l: 148, col: C.bear },
    { x: 270, o: 143, c: 162, h: 138, l: 168, col: C.bear },
    { x: 310, o: 162, c: 184, h: 155, l: 190, col: C.bear },
  ];
  const right = [
    { x: 445, o: 166, c: 148, h: 142, l: 173, col: C.bull },
    { x: 485, o: 148, c: 130, h: 123, l: 154, col: C.bull },
    { x: 525, o: 130, c: 114, h: 107, l: 135, col: C.bull },
    { x: 565, o: 112, c: 86, h: 78, l: 118, col: C.bull },
    { x: 605, o: 86, c: 98, h: 82, l: 105, col: C.bear },
    { x: 645, o: 97, c: 78, h: 72, l: 103, col: C.bull },
    { x: 685, o: 78, c: 58, h: 51, l: 84, col: C.bull },
  ];
  return (
    <svg viewBox={`0 0 ${W} 380`} role="img" aria-label="扫荡与有效突破对比" className="dg-svg">
      <rect width={W} height={380} fill={C.ink} />
      {[{ x: 22 }, { x: 392 }].map((p, i) => (
        <rect key={i} x={p.x} y="18" width="346" height="286" rx="12" fill="rgba(255,255,255,0.025)" stroke="rgba(255,255,255,0.06)" />
      ))}
      <text x="42" y="46" {...labelProps('bull', 14, 'start', 700)}>扫荡 / Sweep</text>
      <text x="412" y="46" {...labelProps('bear', 14, 'start', 700)}>有效突破 / Break</text>
      <line x1="42" x2="350" y1="104" y2="104" stroke={C.blue} strokeWidth="1.4" strokeDasharray="6 5" />
      <line x1="412" x2="720" y1="104" y2="104" stroke={C.blue} strokeWidth="1.4" strokeDasharray="6 5" />
      <text x="348" y="94" {...labelProps('blue', 10, 'end')}>关键高点</text>
      <text x="718" y="94" {...labelProps('blue', 10, 'end')}>关键高点</text>
      {left.map((k) => (
        <MiniCandle key={k.x} cx={k.x} o={k.o} c={k.c} h={k.h} l={k.l} color={k.col} />
      ))}
      {right.map((k) => (
        <MiniCandle key={k.x} cx={k.x} o={k.o} c={k.c} h={k.h} l={k.l} color={k.col} />
      ))}
      <text x="204" y="60" {...labelProps('gold', 11, 'middle')}>影线刺破，收盘回到下方</text>
      <text x="572" y="60" {...labelProps('gold', 11, 'middle')}>实体收盘站上，回踩守住</text>
      <text x="195" y="332" {...labelProps('white', 12, 'middle', 600)}>收盘回到区间内 → 观察反转</text>
      <text x="565" y="332" {...labelProps('white', 12, 'middle', 600)}>收盘突破 + 回踩不破 → 可能延续</text>
      <text x="380" y="361" {...labelProps('muted', 11, 'middle')}>同一个价位，相反的收盘结果，含义完全不同。</text>
    </svg>
  );
}

/* ---------- 2. Premium / Discount / OTE range ladder ---------- */

function RangeDiagram({ mode = 'ote' }) {
  const top = 62;
  const bottom = 320;
  const barX = 494;
  const barW = 86;
  const yFromHigh = (r) => top + r * (bottom - top);
  const isOte = mode === 'ote';
  const oteTop = yFromHigh(0.62);
  const oteBottom = yFromHigh(0.79);
  const oteMid = yFromHigh(0.705);
  const eq = yFromHigh(0.5);

  const upLeg = 'M 46 306 L 78 286 L 102 296 L 144 246 L 172 260 L 214 198 L 244 212 L 288 150 L 320 164 L 372 96 L 406 108 L 438 72';
  const pull = isOte
    ? 'M 438 72 C 456 96, 470 134, 482 170 C 494 198, 504 230, 516 247'
    : 'M 438 72 C 456 96, 470 128, 486 162 C 496 180, 506 196, 516 212';
  const bounce = isOte
    ? 'M 516 247 C 540 238, 556 198, 580 186 C 604 172, 624 114, 660 92 C 680 80, 694 62, 710 48'
    : 'M 516 212 C 540 198, 562 172, 584 150 C 610 124, 630 102, 662 84 C 678 76, 694 64, 710 50';

  const levels = isOte
    ? [
        { r: 0, label: '0.0 摆动高点' },
        { r: 0.5, label: '0.5 均衡 Equilibrium' },
        { r: 0.62, label: '0.62 OTE 上沿' },
        { r: 0.705, label: '0.705 中轴' },
        { r: 0.79, label: '0.79 OTE 下沿' },
        { r: 1, label: '1.0 摆动低点' },
      ]
    : [
        { r: 0, label: '0.0 摆动高点' },
        { r: 0.5, label: '0.5 均衡 Equilibrium' },
        { r: 1, label: '1.0 摆动低点' },
      ];

  return (
    <svg viewBox={`0 0 ${W} 400`} role="img" aria-label={isOte ? 'OTE 回撤区间示意' : '溢价折价区间示意'} className="dg-svg">
      <defs>
        <pattern id="dg-grid-range" width="38" height="38" patternUnits="userSpaceOnUse">
          <path d="M 38 0 L 0 0 0 38" fill="none" stroke="rgba(255,255,255,0.035)" strokeWidth="1" />
        </pattern>
        <marker id="dg-arrow-mint" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M 0 0 L 10 5 L 0 10 z" fill={C.bull} />
        </marker>
      </defs>
      <rect width={W} height={400} fill={C.ink} />
      <rect x="22" y="24" width="716" height="322" fill="url(#dg-grid-range)" />

      {/* range bar */}
      <rect x={barX} y={top} width={barW} height={eq - top} fill={C.bear} opacity="0.16" />
      <rect x={barX} y={eq} width={barW} height={bottom - eq} fill={C.bull} opacity="0.13" />
      <rect x={barX} y={top} width={barW} height={bottom - top} fill="none" stroke="rgba(255,255,255,0.22)" />
      <line x1={barX - 12} x2={barX + barW + 8} y1={eq} y2={eq} stroke={C.white} strokeWidth="1.2" strokeDasharray="6 5" />
      <text x={barX + barW / 2} y={top + 26} {...labelProps('bear', 11, 'middle', 700)}>溢价 Premium</text>
      <text x={barX + barW / 2} y={bottom - 18} {...labelProps('bull', 11, 'middle', 700)}>折价 Discount</text>

      {isOte && (
        <>
          <rect x={barX} y={oteTop} width={barW} height={oteBottom - oteTop} fill={C.gold} opacity="0.32" stroke={C.gold} strokeWidth="1.2" />
          <line x1={barX - 16} x2={barX + barW + 8} y1={oteMid} y2={oteMid} stroke={C.gold} strokeWidth="1.6" strokeDasharray="4 3" />
        </>
      )}

      {levels.map((l) => {
        const yy = yFromHigh(l.r);
        return (
          <g key={l.r}>
            <line x1={barX + barW} x2={barX + barW + 10} y1={yy} y2={yy} stroke="rgba(255,255,255,0.35)" />
            <text
              x={barX + barW + 14}
              y={yy + 4}
              {...labelProps(l.label.includes('0.705') || (isOte && (l.r === 0.62 || l.r === 0.79)) ? 'gold' : 'white', 10.5, 'start', 600)}
            >
              {l.label}
            </text>
          </g>
        );
      })}

      <path d={upLeg} fill="none" stroke={C.bull} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      <path d={pull} fill="none" stroke={C.bear} strokeWidth="3" strokeLinecap="round" />
      <path d={bounce} fill="none" stroke={C.bull} strokeWidth="3" strokeLinecap="round" markerEnd="url(#dg-arrow-mint)" />
      <circle cx="438" cy="72" r="5" fill={C.ink} stroke={C.bull} strokeWidth="2.4" />
      <circle cx="46" cy="306" r="5" fill={C.ink} stroke={C.bull} strokeWidth="2.4" />
      <text x="46" y="332" {...labelProps('bull', 12, 'start', 600)}>摆动低点</text>
      <text x="424" y="54" {...labelProps('bull', 12, 'end', 600)}>摆动高点</text>
      <text x="432" y="110" {...labelProps('muted', 11, 'end')}>主升段</text>
      <text x="456" y="210" {...labelProps('bear', 11, 'middle')}>回撤</text>

      <text x="44" y="58" {...labelProps('white', 13, 'start', 700)}>
        {isOte ? '做多示例：回撤到折价区深处' : '做多示例：只在折价区寻找机会'}
      </text>
      <text x="44" y="80" {...labelProps('muted', 11, 'start')}>
        {isOte ? '0.62–0.79 回撤带；0.705 为中轴，不是神奇数字' : '价格在溢价区时，不追多；等待回撤到均衡线下方'}
      </text>

      {isOte && (
        <g>
          <line x1="470" y1="296" x2={barX + 8} y2={oteMid + 10} stroke={C.gold} strokeWidth="1" strokeDasharray="3 3" />
          <text x="466" y="292" {...labelProps('gold', 12, 'end', 700)}>OTE 做多区</text>
          <text x="466" y="309" {...labelProps('gold', 10, 'end')}>0.62 – 0.79</text>
        </g>
      )}

      <text x="380" y="380" {...labelProps('muted', 11, 'middle')}>
        {isOte ? 'OTE 是“位置滤镜”：还需要 FVG、OB 或结构确认来回答“为什么做”。' : '区间被实体收盘破坏后，旧区间作废，重新锚定新的摆动高低点。'}
      </text>
    </svg>
  );
}

/* ---------- 3. AMD / Power of Three ---------- */

function AmdDiagram() {
  return (
    <svg viewBox={`0 0 ${W} 390`} role="img" aria-label="三的力量：吸筹、操纵、派发" className="dg-svg">
      <defs>
        <pattern id="dg-grid-amd" width="38" height="38" patternUnits="userSpaceOnUse">
          <path d="M 38 0 L 0 0 0 38" fill="none" stroke="rgba(255,255,255,0.035)" strokeWidth="1" />
        </pattern>
      </defs>
      <rect width={W} height={390} fill={C.ink} />
      <rect x="22" y="22" width="716" height="318" fill="url(#dg-grid-amd)" />

      <rect x="22" y="22" width="210" height="318" fill={C.blue} opacity="0.06" />
      <rect x="232" y="22" width="176" height="318" fill={C.bear} opacity="0.06" />
      <rect x="408" y="22" width="330" height="318" fill={C.bull} opacity="0.06" />

      <line x1="34" x2="726" y1="214" y2="214" stroke={C.white} strokeWidth="1.2" strokeDasharray="6 5" opacity="0.55" />
      <text x="724" y="204" {...labelProps('white', 11, 'end', 600)}>午夜开盘价 Midnight Open（00:00 ET）</text>

      <text x="127" y="48" {...labelProps('blue', 14, 'middle', 700)}>① 吸筹 Accumulation</text>
      <text x="320" y="48" {...labelProps('bear', 14, 'middle', 700)}>② 操纵 Manipulation</text>
      <text x="572" y="48" {...labelProps('bull', 14, 'middle', 700)}>③ 派发 Distribution</text>

      {/* price curve */}
      <path
        d="M 44 220 C 66 204, 76 232, 98 220 C 116 210, 126 228, 146 218 C 164 208, 178 230, 198 216 C 212 206, 224 214, 236 212
           C 262 208, 276 224, 292 250 C 306 274, 322 332, 341 331 C 358 330, 368 286, 384 252 C 394 232, 402 218, 416 212
           C 440 204, 458 194, 478 170 C 494 152, 508 172, 524 146 C 542 118, 560 98, 584 90 C 614 80, 648 76, 700 54"
        fill="none"
        stroke={C.bull}
        strokeWidth="3.2"
        strokeLinecap="round"
      />
      <circle cx="44" cy="220" r="4.5" fill={C.ink} stroke={C.white} strokeWidth="2" />
      <circle cx="341" cy="331" r="5" fill={C.ink} stroke={C.bear} strokeWidth="2.4" />
      <circle cx="700" cy="54" r="5" fill={C.ink} stroke={C.bull} strokeWidth="2.4" />

      {/* accumulation bracket */}
      <path d="M 52 246 L 52 256 L 218 256 L 218 246" fill="none" stroke={C.blue} strokeWidth="1.2" opacity="0.7" />
      <text x="135" y="274" {...labelProps('blue', 11, 'middle')}>区间内止损单不断累积</text>

      <text x="341" y="356" {...labelProps('bear', 12, 'middle', 600)}>犹大摆动 Judas Swing：先向反方向扫损</text>
      <text x="286" y="152" {...labelProps('muted', 11, 'end')}>看似要跌，其实在收集对手盘</text>
      <path d="M 292 158 C 312 170, 326 190, 338 220" fill="none" stroke={C.muted} strokeWidth="1" strokeDasharray="3 3" />

      <text x="604" y="142" {...labelProps('bull', 12, 'middle', 600)}>收复午夜开盘价 → 向流动性目标扩展</text>

      <text x="380" y="378" {...labelProps('muted', 11, 'middle')}>
        看涨 PO3 日：开盘 → 向下操纵 → 向上派发；看跌日完全镜像。并非每天都有清晰的三幕。
      </text>
    </svg>
  );
}

/* ---------- 4. SMT divergence ---------- */

function SmtDiagram() {
  const nq = 'M 52 258 L 92 228 L 122 242 L 162 184 L 198 198 L 238 140 L 268 156 L 304 96 L 342 152 L 372 246';
  const es = 'M 418 260 L 458 232 L 488 246 L 528 190 L 562 204 L 600 134 L 630 166 L 666 158 L 700 210 L 732 268';
  return (
    <svg viewBox={`0 0 ${W} 390`} role="img" aria-label="SMT 背离示意" className="dg-svg">
      <rect width={W} height={390} fill={C.ink} />
      <rect x="22" y="20" width="350" height="292" rx="10" fill="rgba(255,255,255,0.025)" stroke="rgba(255,255,255,0.07)" />
      <rect x="388" y="20" width="350" height="292" rx="10" fill="rgba(255,255,255,0.025)" stroke="rgba(255,255,255,0.07)" />
      <text x="42" y="46" {...labelProps('white', 13, 'start', 700)}>NQ · 纳斯达克 100</text>
      <text x="408" y="46" {...labelProps('white', 13, 'start', 700)}>ES · 标普 500</text>

      <line x1="42" x2="352" y1="140" y2="140" stroke={C.muted} strokeWidth="1" strokeDasharray="4 4" opacity="0.6" />
      <line x1="408" x2="718" y1="134" y2="134" stroke={C.muted} strokeWidth="1" strokeDasharray="4 4" opacity="0.6" />
      <rect x="282" y="76" width="48" height="42" rx="6" fill={C.bear} opacity="0.16" stroke={C.bear} strokeDasharray="4 3" />
      <rect x="644" y="140" width="46" height="42" rx="6" fill={C.bear} opacity="0.16" stroke={C.bear} strokeDasharray="4 3" />

      <path d={nq} fill="none" stroke={C.bull} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      <path d={es} fill="none" stroke={C.blue} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />

      <circle cx="238" cy="140" r="4.5" fill={C.ink} stroke={C.muted} strokeWidth="2" />
      <circle cx="304" cy="96" r="5" fill={C.ink} stroke={C.bull} strokeWidth="2.4" />
      <circle cx="600" cy="134" r="4.5" fill={C.ink} stroke={C.muted} strokeWidth="2" />
      <circle cx="666" cy="158" r="5" fill={C.ink} stroke={C.bear} strokeWidth="2.4" />

      <text x="306" y="70" {...labelProps('bull', 12, 'middle', 700)}>更高的高点 HH</text>
      <text x="668" y="132" {...labelProps('bear', 12, 'middle', 700)}>更低的高点 LH</text>

      <text x="197" y="334" {...labelProps('bull', 12, 'middle', 600)}>创出新高，应该确认强势</text>
      <text x="563" y="334" {...labelProps('bear', 12, 'middle', 600)}>拒绝确认，暴露相对弱势</text>
      <text x="380" y="378" {...labelProps('white', 12, 'middle', 600)}>
        看跌 SMT：相关品种在同一时间、同一级别出现结构分歧 → 等待 MSS / CISD 再考虑做空
      </text>
    </svg>
  );
}

/* ---------- wrapper ---------- */

export default function LessonDiagram({ id }) {
  const spec = DIAGRAMS[id];
  const note = DIAGRAM_NOTES[id];
  if (!spec && !note) return null;

  let title = note?.title || spec?.title || '';
  let caption = note?.caption || spec?.caption || '';
  let svg = null;

  if (id === 'sweep-vs-break') svg = <SweepBreakDiagram />;
  else if (id === 'premium-discount') svg = <RangeDiagram mode="premium" />;
  else if (id === 'ote') svg = <RangeDiagram mode="ote" />;
  else if (id === 'amd') svg = <AmdDiagram />;
  else if (id === 'smt') svg = <SmtDiagram />;
  else if (spec?.kind === 'candle') svg = <CandleSpec spec={spec} />;

  if (!svg) return null;

  return (
    <figure className="diagram-card">
      <div className="diagram-head">
        <span className="diagram-kicker">
          <span className="diagram-dot" />
          原创图解 · SCHEMATIC
        </span>
        <h4>{title}</h4>
      </div>
      <div className="diagram-canvas">{svg}</div>
      {caption && <figcaption>{caption}</figcaption>}
    </figure>
  );
}
