// Every chart on this site is an original schematic drawn from scratch.
// Prices are fictional and only exist to make the structure easy to see.

export const CHART_COLORS = {
  bull: '#4fd1a5',
  bear: '#f07b6b',
  gold: '#e6b455',
  blue: '#7db9e8',
  violet: '#b8a1e3',
  muted: '#8aa398',
  white: '#edf4ef',
  ink: '#0b1a15',
};

/** Build OHLC candles from a list of closes, with optional wick/body overrides. */
function mk(closes, opts = {}) {
  const { wick = 0.42, highs = {}, lows = {}, opens = {}, bodies = {} } = opts;
  let prev = closes[0] - (bodies[0] ?? 0.2);
  return closes.map((close, i) => {
    const open = opens[i] ?? prev;
    const hi = highs[i] ?? Math.max(open, close) + wick * (0.72 + 0.2 * (i % 3));
    const lo = lows[i] ?? Math.min(open, close) - wick * (0.7 + 0.16 * ((i + 1) % 3));
    prev = close;
    return { o: open, h: Math.max(hi, open, close), l: Math.min(lo, open, close), c: close };
  });
}

const liquidityCloses = [
  104, 106, 108, 107, 105, 104.5, 106.5, 108, 106, 104.5, 102, 100, 98.8, 100.6, 101.2, 99.2, 97.2, 98.6,
  101.5, 104.5, 106.5, 108, 109.6, 110.2, 108.6,
];

const mssCloses = [
  108.5, 107, 105.8, 106.6, 105, 103.5, 102.2, 103, 101.4, 100.2, 98.8, 97.2, 98.6, 100.6, 102.6, 104, 103,
  102.2, 101.4, 101, 102.8, 104.8, 107, 109.4, 111.8,
];

const cisdCloses = [
  106, 105.2, 104.4, 103.8, 104.6, 103, 101.8, 100.4, 99, 100.2, 101.8, 103, 105, 105.2, 104.8, 105.6, 107.2,
  109, 110.4, 112,
];

const model2022Closes = [
  112, 111.2, 110.4, 109.6, 108.6, 107.2, 106.2, 107, 108.2, 107.4, 108.8, 110, 111.2, 112.8, 111.4, 109.6,
  107.8, 106.2, 106.9, 107.6, 108.6, 107.4, 105.8, 104.4, 102.8, 101.2, 99.8, 98.6, 97.2,
];

export const DIAGRAMS = {
  liquidity: {
    kind: 'candle',
    title: '流动性池：高点之上与低点之下',
    caption: '先找出“止损单与突破单最密集”的位置，再观察价格到达那里之后的反应。',
    candles: mk(liquidityCloses, {
      highs: { 2: 110.2, 7: 110.3, 22: 110.35, 23: 112.6 },
      lows: { 12: 97.4, 16: 96.2 },
    }),
    yMin: 94.5,
    yMax: 114,
    lines: [
      { y: 110.3, label: '买方流动性 BSL', color: 'blue', dash: true },
      { y: 97.7, label: '卖方流动性 SSL', color: 'coral', dash: true },
    ],
    annotations: [
      { x: 15.2, y: 94.8, text: '① 扫荡 SSL：刺破前低后收回', color: 'coral', size: 12, anchor: 'end' },
      { x: 23.2, y: 113.3, text: '② 扫荡 BSL：刺破等高后回落', color: 'blue', size: 12, anchor: 'end' },
    ],
  },

  'erl-irl': {
    kind: 'candle',
    title: 'ERL → IRL → ERL：价格交付的循环',
    caption: '扫荡区间外部（ERL）之后，价格往往回踩区间内部（IRL）的失衡区，再向对侧 ERL 扩展。',
    candles: mk(
      [108, 107, 105.5, 104, 102, 100.5, 99, 98.2, 96.8, 99.8, 102.5, 104.8, 106, 107.8, 106.6, 105.2, 106.2, 108.5, 110, 111.8, 113.2, 112.6, 113.8, 115.2],
      { highs: { 10: 103.4 }, lows: { 10: 99.2, 12: 105.8 } },
    ),
    yMin: 94.8,
    yMax: 117,
    lines: [
      { y: 112.2, label: 'ERL · 外部流动性', color: 'blue', dash: true, labelX: 1.2 },
      { y: 97.2, label: 'ERL · 外部流动性', color: 'blue', dash: true },
      { y: 105, label: '均衡 50%', color: 'muted', dash: true },
    ],
    zones: [
      { fromX: 10.5, toX: 24, fromY: 103.5, toY: 105.7, color: 'gold', label: 'IRL · FVG 回踩区', opacity: 0.16, labelAtX: 17.2, labelBelow: true },
    ],
    annotations: [
      { x: 8, y: 95.6, text: '① 扫荡 SSL', color: 'coral', size: 12 },
      { x: 12.0, y: 102.2, text: '② 回踩 IRL', color: 'gold', size: 12, anchor: 'start' },
      { x: 24, y: 116, text: '③ 扩展至 ERL', color: 'blue', size: 12, anchor: 'end' },
    ],
  },

  dol: {
    kind: 'candle',
    title: '流动性目标（Draw on Liquidity）',
    caption: '先问“价格刚刚拿走了哪一边的流动性”，再问“下一处明显的流动性在哪里”。',
    candles: mk(
      [106, 105, 104, 102.5, 101, 99.5, 98.2, 96.8, 97.8, 100, 102, 104, 106, 108, 107.2, 106.2, 108.8, 111, 113, 114.2, 113.2, 112.4, 114.8, 116.2],
      { lows: { 7: 96.3 }, highs: { 19: 114.9, 22: 115.6 } },
    ),
    yMin: 95,
    yMax: 118,
    lines: [
      { y: 114.4, label: 'PDH · 前日高点', color: 'blue', dash: true, labelX: 2.2 },
      { y: 98.0, label: 'PDL · 前日低点', color: 'coral', dash: true },
    ],
    annotations: [
      { x: 7, y: 94.9, text: '① 扫荡 PDL 并反转', color: 'coral', size: 12 },
      { x: 22, y: 117.1, text: '② DOL：下一处买方流动性', color: 'blue', size: 12, anchor: 'end' },
    ],
  },

  bos: {
    kind: 'candle',
    title: '结构突破（BOS）：趋势延续',
    caption: '收盘价突破前一个摆动高点，并伴随位移，说明买方仍在控制交付方向。',
    candles: mk(
      [100, 101.5, 103, 104.5, 106, 105, 103.8, 103.2, 104.8, 106.2, 107.8, 109.2, 108, 106.8, 106.4, 107.8, 109.5, 111, 112.5, 111.4, 110.4, 112, 113.6, 115],
      { highs: { 4: 106.5, 10: 109.4, 18: 112.7 }, lows: { 7: 103.0, 14: 106.2, 20: 110.2 } },
    ),
    yMin: 98.5,
    yMax: 116.5,
    lines: [
      { y: 106.5, fromX: 4, toX: 11.5, label: 'BOS', color: 'bull', dash: true },
      { y: 112.6, fromX: 18, toX: 22, label: 'BOS', color: 'bull', dash: true, labelX: 18.2 },
    ],
    annotations: [
      { x: 4, y: 107.6, text: 'HH', color: 'muted', size: 11 },
      { x: 7.2, y: 102.1, text: 'HL', color: 'bull', size: 11 },
      { x: 10.2, y: 110.5, text: '收盘突破', color: 'bull', size: 11 },
      { x: 14.2, y: 105.3, text: 'HL', color: 'bull', size: 11 },
    ],
  },

  mss: {
    kind: 'candle',
    title: '看涨市场结构转变（MSS）+ FVG 入场',
    caption: '先扫荡卖方流动性，再以位移收盘突破短期摆动高点；随后回踩位移留下的 FVG。',
    candles: mk(mssCloses, {
      highs: { 7: 103.8, 12: 99.0 },
      lows: { 11: 95.8, 14: 100.2, 18: 100.8, 19: 99.5 },
      opens: { 13: 98.6, 14: 100.6 },
    }),
    yMin: 94.3,
    yMax: 113.5,
    lines: [
      { y: 97.7, fromX: 2, toX: 11, label: '前低 · SSL', color: 'coral', dash: true, labelX: 2.2 },
      { y: 103.8, fromX: 7, toX: 14.2, label: 'MSS 确认线', color: 'violet', dash: true },
    ],
    zones: [
      { fromX: 11.9, toX: 24, fromY: 99.0, toY: 100.25, color: 'gold', label: 'FVG · 回踩入场区', opacity: 0.2, labelAtX: 20.0 },
    ],
    annotations: [
      { x: 11, y: 94.8, text: '① 扫荡 SSL', color: 'coral', size: 12 },
      { x: 15.2, y: 105.3, text: '② 位移 + 收盘突破', color: 'violet', size: 12 },
      { x: 19.8, y: 98.1, text: '③ 回踩 FVG', color: 'gold', size: 12, anchor: 'middle' },
      { x: 24, y: 112.7, text: '④ 目标：对侧流动性', color: 'blue', size: 12, anchor: 'end' },
    ],
  },

  cisd: {
    kind: 'candle',
    title: '看涨交付状态改变（CISD）',
    caption: '价格以实体收盘站上“最后一段下跌的首根阴线开盘价”，说明下跌交付可能已经结束。',
    candles: mk(cisdCloses, {
      highs: { 4: 104.8 },
      lows: { 8: 97.7 },
      opens: { 5: 104.6 },
    }),
    yMin: 96.5,
    yMax: 113.5,
    lines: [{ y: 104.6, fromX: 4.5, toX: 12.3, label: 'CISD 确认线', color: 'gold', dash: true }],
    annotations: [
      { x: 8, y: 96.9, text: '扫荡低点', color: 'coral', size: 11 },
      { x: 12.4, y: 108.2, text: '实体收盘站上 → CISD', color: 'gold', size: 12 },
      { x: 14.6, y: 103.4, text: '回踩不破', color: 'muted', size: 11 },
      { x: 19, y: 113, text: '延续上行', color: 'bull', size: 12, anchor: 'end' },
    ],
  },

  fvg: {
    kind: 'candle',
    title: '看涨公允价值缺口（Bullish FVG / BISI）',
    caption: '第一根 K 线的高点与第三根 K 线的低点之间没有重叠，中间那根 K 线留下了单边失衡。',
    candles: mk(
      [98.4, 99.2, 100.0, 100.8, 101.4, 102.2, 106.6, 107.2, 108.2, 107.4, 106.0, 104.8, 103.8, 105.2, 107.0, 108.8, 110.2, 111.6],
      { highs: { 5: 102.5 }, lows: { 5: 101.7, 6: 101.3, 7: 104.9, 12: 103.3 }, opens: { 7: 106.6 } },
    ),
    yMin: 97,
    yMax: 113.5,
    zones: [{ fromX: 5.4, toX: 17, fromY: 102.5, toY: 104.9, color: 'gold', label: 'FVG · 失衡区间', opacity: 0.2, labelAtX: 8.7 }],
    lines: [{ y: 103.7, fromX: 5.5, toX: 17, label: 'CE 50%', color: 'white', dash: true }],
    annotations: [
      { x: 5, y: 101.2, text: 'C1', color: 'muted', size: 11, anchor: 'middle' },
      { x: 6, y: 108.0, text: 'C2 位移', color: 'bull', size: 12, anchor: 'middle' },
      { x: 7, y: 108.4, text: 'C3', color: 'muted', size: 11, anchor: 'middle' },
      { x: 12, y: 102.2, text: '回踩 CE 后延续', color: 'gold', size: 11, anchor: 'middle' },
    ],
  },

  'order-block': {
    kind: 'candle',
    title: '看涨订单块（Bullish Order Block）',
    caption: '位移前的最后一根（或一组）阴线。回踩订单块时观察它是否守住，止损放在其失效侧之外。',
    candles: mk(
      [105, 104, 103, 102, 101.2, 100.4, 99.8, 104.8, 107.2, 108.2, 107.2, 106.0, 104.8, 103.6, 102.2, 101.4, 100.1, 101.2, 102.8, 104.8, 107.2, 109.6, 111.4, 113.2],
      { opens: { 6: 100.4, 7: 99.8 }, highs: { 6: 100.1, 16: 100.3 }, lows: { 6: 99.1, 7: 99.5, 8: 104.6, 16: 99.8 } },
    ),
    yMin: 97.5,
    yMax: 115,
    zones: [
      { fromX: 6, toX: 24, fromY: 99.1, toY: 100.3, color: 'gold', label: 'OB · 均值阈值 50% 实体', opacity: 0.22, labelAtX: 18.4 },
      { fromX: 7.3, toX: 24, fromY: 100.1, toY: 104.5, color: 'blue', label: 'FVG', opacity: 0.08, labelAtX: 8.8 },
    ],
    lines: [
      { y: 98.5, fromX: 14.5, toX: 24, label: '止损', color: 'coral', dash: true },
      { y: 112.6, fromX: 18, toX: 24, label: '目标：DOL', color: 'blue', dash: true, labelX: 17.7 },
    ],
    annotations: [
      { x: 6, y: 98.1, text: '① 最后一段下跌 K 线', color: 'gold', size: 11, anchor: 'start' },
      { x: 8.2, y: 108.9, text: '② 位移 + 结构突破', color: 'bull', size: 12 },
      { x: 16, y: 98.6, text: '③ 回踩', color: 'gold', size: 11, anchor: 'middle' },
    ],
  },

  breaker: {
    kind: 'candle',
    title: '看跌破坏块（Bearish Breaker）',
    caption: '原本的看涨订单块被实体收盘跌破后失效；价格回抽该区域时，它可能以相反方向起作用。',
    candles: mk(
      [104, 103, 102, 101, 100.4, 99.8, 100.0, 102.4, 104.6, 105.4, 104.8, 103.6, 102.0, 100.6, 99.2, 98.4, 97.8, 98.6, 99.6, 100.4, 99.4, 98.2, 96.8, 95.4, 94.0],
      { opens: { 6: 100.4, 7: 99.8 }, highs: { 6: 100.1, 19: 100.5 }, lows: { 6: 99.4, 7: 99.5 } },
    ),
    yMin: 92.5,
    yMax: 107,
    zones: [{ fromX: 6, toX: 22, fromY: 99.4, toY: 100.4, color: 'gold', label: '原看涨 OB → 破坏块', opacity: 0.2, labelAtX: 15.2 }],
    lines: [
      { y: 101.0, fromX: 18, toX: 24, label: '止损', color: 'coral', dash: true },
      { y: 94.5, fromX: 20, toX: 24, label: '目标', color: 'blue', dash: true, labelX: 20.2 },
    ],
    annotations: [
      { x: 13.8, y: 106.3, text: '① 实体收盘跌破 → 失效', color: 'coral', size: 12, anchor: 'end' },
      { x: 19.1, y: 101.5, text: '② 回抽做空', color: 'gold', size: 12, anchor: 'middle' },
    ],
  },

  judas: {
    kind: 'candle',
    title: '犹大摆动（Judas Swing）：假突破后的反转',
    caption: '开盘阶段先向亚洲区间的一侧假突破，扫掉止损后再收复区间，真正的方向才展开。',
    candles: mk(
      [104, 104.8, 105.2, 104.6, 105.0, 105.4, 104.8, 105.1, 104.9, 105.3, 104.2, 103.2, 102.2, 103.4, 104.6, 105.6, 106.4, 107.2, 108.0, 108.8, 107.9, 106.8, 107.6, 109.2, 110.8, 112.2, 113.6],
      { highs: { 2: 105.6, 5: 105.65 }, lows: { 3: 104.4, 6: 104.35, 12: 101.2 }, opens: { 13: 102.2 } },
    ),
    yMin: 99.8,
    yMax: 115,
    bands: [{ fromX: -0.5, toX: 9.5, color: 'blue', label: '亚洲区间 · 吸筹 Accumulation', opacity: 0.07 }],
    lines: [
      { y: 105.6, label: '亚洲区间高点', color: 'blue', dash: true },
      { y: 104.4, label: '亚洲区间低点', color: 'coral', dash: true },
    ],
    annotations: [
      { x: 12, y: 100.2, text: '① 假跌破 / 扫荡 SSL', color: 'coral', size: 12 },
      { x: 15.5, y: 108.7, text: '② 收复区间 + MSS', color: 'violet', size: 12 },
      { x: 25, y: 114.2, text: '③ 向对侧流动性派发', color: 'bull', size: 12, anchor: 'end' },
    ],
  },

  'model-2022': {
    kind: 'candle',
    title: '2022 模型：看跌示例',
    caption: '扫荡买方流动性 → 看跌 MSS + 位移 → 回踩 FVG 做空 → 目标指向对侧卖方流动性。',
    candles: mk(model2022Closes, {
      highs: { 0: 112.5, 13: 112.95, 15: 111.6, 17: 107.95, 20: 109.0 },
      lows: { 6: 105.5, 9: 106.9, 15: 109.35, 17: 105.9 },
    }),
    yMin: 95.8,
    yMax: 114.4,
    zones: [{ fromX: 15.2, toX: 28, fromY: 107.9, toY: 109.4, color: 'gold', opacity: 0.2 }],
    lines: [
      { y: 112.5, fromX: 0, toX: 13.4, label: '前高 · BSL', color: 'blue', dash: true, labelX: 4 },
      { y: 106.8, fromX: 9, toX: 17.5, color: 'violet', dash: true },
      { y: 113.1, fromX: 13, toX: 22, label: '止损', color: 'coral', dash: true },
      { y: 100.0, fromX: 20, toX: 28, color: 'blue', dash: true },
    ],
    annotations: [
      { x: 13, y: 113.7, text: '① 扫荡 BSL', color: 'blue', size: 11, anchor: 'end' },
      { x: 10.2, y: 105.6, text: 'MSS 确认线', color: 'violet', size: 11 },
      { x: 17.4, y: 104.8, text: '② 看跌 MSS + 位移', color: 'violet', size: 12 },
      { x: 23.1, y: 108.65, text: '③ 回踩 FVG 入场', color: 'gold', size: 11 },
      { x: 20.2, y: 101.2, text: '目标：卖方流动性 SSL', color: 'blue', size: 11 },
    ],
  },

  'silver-bullet': {
    kind: 'candle',
    title: '银弹（Silver Bullet）：窗口内的第一个 FVG',
    caption: '在纽约时间 10:00–11:00 等一小时的窗口内，等待扫荡、位移与 FVG，再挂单等回踩，不追价。',
    candles: mk(
      [104.0, 103.8, 103.4, 103.0, 102.6, 102.2, 102.4, 102.0, 102.7, 103.2, 105.0, 105.4, 105.0, 104.4, 104.8, 105.8, 107.0, 108.0, 107.6, 107.0, 107.8, 109.2, 110.4, 111.2, 110.8, 111.6, 112.4],
      {
        highs: { 8: 102.8, 9: 103.4, 10: 105.2, 13: 104.6 },
        lows: { 8: 101.7, 10: 103.2, 11: 104.4, 13: 103.9, 14: 104.2 },
        opens: { 10: 102.7, 11: 105.0, 12: 105.4 },
      },
    ),
    yMin: 100.8,
    yMax: 114,
    bands: [{ fromX: 8, toX: 16, color: 'blue', label: '10:00–11:00 ET · Silver Bullet 窗口', opacity: 0.08 }],
    zones: [{ fromX: 9.4, toX: 27, fromY: 103.4, toY: 104.4, color: 'gold', label: '窗口内首个 FVG', opacity: 0.2, labelAtX: 16.0 }],
    lines: [
      { y: 101.6, fromX: 8, toX: 26, label: '止损', color: 'coral', dash: true },
      { y: 112.2, fromX: 14, toX: 26, label: '目标：流动性', color: 'blue', dash: true, labelX: 15.2 },
    ],
    annotations: [
      { x: 8, y: 101.0, text: '① 扫荡短期低点', color: 'coral', size: 11, anchor: 'start' },
      { x: 13.6, y: 102.5, text: '② 回踩 FVG 入场', color: 'gold', size: 11, anchor: 'middle' },
    ],
  },

  'ob-fvg': {
    kind: 'candle',
    title: '订单块 + FVG 共振：趋势延续做多',
    caption: 'BOS 之后，位移留下 FVG，而 FVG 与位移前的最后一段阴线（OB）部分重叠。回踩重叠区是关注点。',
    candles: mk(
      [100, 101, 102, 103, 104.2, 103.2, 102.5, 103.0, 105.0, 106.8, 108.2, 107.2, 106.0, 104.9, 103.7, 105.2, 107.4, 109.2, 110.4, 111.2, 113.0, 114.4],
      {
        opens: { 6: 103.4, 7: 102.5, 8: 103.0 },
        highs: { 3: 104.4, 6: 103.5, 7: 103.2, 8: 105.2 },
        lows: { 6: 102.0, 7: 102.4, 8: 102.9, 14: 103.2, 15: 104.2 },
      },
    ),
    yMin: 100.5,
    yMax: 116,
    zones: [
      { fromX: 6, toX: 22, fromY: 102.0, toY: 103.5, color: 'gold', label: 'OB', opacity: 0.18, labelAtX: 16.2 },
      { fromX: 7.3, toX: 22, fromY: 103.2, toY: 104.4, color: 'blue', label: 'FVG', opacity: 0.12, labelAtX: 16.2 },
      { fromX: 7.3, toX: 22, fromY: 103.2, toY: 103.5, color: 'violet', opacity: 0.4 },
    ],
    lines: [
      { y: 104.4, fromX: 3, toX: 8.4, label: 'BOS', color: 'bull', dash: true },
      { y: 101.6, fromX: 13, toX: 22, label: '止损', color: 'coral', dash: true, labelX: 13.0 },
      { y: 113.8, fromX: 16, toX: 22, label: '目标', color: 'blue', dash: true, labelX: 15.9 },
    ],
    annotations: [
      { x: 14.5, y: 100.9, text: '回踩 OB + FVG 共振区', color: 'gold', size: 11, anchor: 'middle' },
    ],
  },

  'turtle-soup': {
    kind: 'candle',
    title: '海龟汤（Turtle Soup）：假跌破前低后的反转',
    caption: '价格跌破众所周知的前低，却没有延续；当它重新收回并完成结构确认，突破交易者就成了对手盘。',
    candles: mk(
      [105, 104, 103, 102, 101.5, 100.8, 101.2, 100.4, 99.6, 98.8, 97.8, 96.2, 97.2, 98.6, 100.2, 101.4, 102.2, 103.0, 104.4, 105.8, 107, 108.2],
      { lows: { 11: 95.7, 9: 98.4 }, highs: { 5: 101.6, 2: 103.8 } },
    ),
    yMin: 94.2,
    yMax: 110,
    lines: [
      { y: 99.4, fromX: 0, toX: 14.2, label: '前低 / 20 周期低点', color: 'coral', dash: true, labelX: 0.2 },
      { y: 108.4, fromX: 16, toX: 21, label: '目标：区间高点', color: 'blue', dash: true },
    ],
    annotations: [
      { x: 11, y: 94.8, text: '① 假跌破 / 扫荡 SSL', color: 'coral', size: 12 },
      { x: 16.2, y: 101.4, text: '② 收回并确认', color: 'violet', size: 12 },
    ],
  },
};

export const DIAGRAM_NOTES = {
  'sweep-vs-break': {
    title: '扫荡还是突破？看收盘，不只看影线',
    caption: '同样是刺破关键高点，收回区间内与收盘站上，是两种完全不同的信息。',
  },
  'premium-discount': {
    title: '溢价区、折价区与均衡',
    caption: '同一个处理区间里，50% 均衡线以上是溢价，以下是折价；方向决定你去哪一半找机会。',
  },
  ote: {
    title: '最优交易入场（OTE）：0.62–0.79 回撤',
    caption: '做多时，OTE 位于折价区深处；做空时镜像到溢价区。它回答“在哪里看”，不回答“为什么做”。',
  },
  amd: {
    title: '三的力量（Power of Three / AMD）',
    caption: '吸筹 → 操纵（犹大摆动）→ 派发。并非每一天都走出标准三幕，事后来看总是比当下清楚。',
  },
  smt: {
    title: 'SMT 背离：相关品种拒绝确认',
    caption: '同一时间、同一级别，一个品种创出新高，另一个却没有。它只是线索，需要结构确认。',
  },
};
