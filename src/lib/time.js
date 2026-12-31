export const NY_TZ = 'America/New_York';

const DAY_NAMES = {
  Sun: 0,
  Mon: 1,
  Tue: 2,
  Wed: 3,
  Thu: 4,
  Fri: 5,
  Sat: 6,
};

/** Parts of a Date as seen on the New York wall clock. */
export function getNYParts(date = new Date()) {
  const fmt = new Intl.DateTimeFormat('en-US', {
    timeZone: NY_TZ,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hourCycle: 'h23',
    weekday: 'short',
    timeZoneName: 'short',
  });
  const parts = {};
  for (const p of fmt.formatToParts(date)) {
    if (p.type !== 'literal') parts[p.type] = p.value;
  }
  return {
    year: Number(parts.year),
    month: Number(parts.month),
    day: Number(parts.day),
    hour: Number(parts.hour) % 24,
    minute: Number(parts.minute),
    second: Number(parts.second),
    weekday: parts.weekday,
    weekdayIndex: DAY_NAMES[parts.weekday] ?? 0,
    tzName: parts.timeZoneName || 'ET',
    minutes: (Number(parts.hour) % 24) * 60 + Number(parts.minute),
  };
}

/** Offset of New York relative to UTC in minutes: -300 (EST) or -240 (EDT). */
export function nyOffsetMinutes(date) {
  const p = getNYParts(date);
  const asUTC = Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second);
  const utcSeconds = Math.floor(date.getTime() / 1000) * 1000;
  return Math.round((asUTC - utcSeconds) / 60000);
}

/** Convert a New York wall-clock date + minutes-from-midnight into a real Date (UTC instant). */
export function nyWallTimeToDate(year, month, day, minutes) {
  const base = Date.UTC(year, month - 1, day, 0, minutes);
  let ts = base + 5 * 3600 * 1000;
  for (let i = 0; i < 5; i += 1) {
    const offset = nyOffsetMinutes(new Date(ts));
    const next = base - offset * 60000;
    if (next === ts) break;
    ts = next;
  }
  return new Date(ts);
}

export function formatHM(minutes) {
  const m = ((minutes % 1440) + 1440) % 1440;
  return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
}

export function formatHMS(date) {
  const fmt = new Intl.DateTimeFormat('zh-CN', {
    timeZone: NY_TZ,
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hourCycle: 'h23',
  });
  return fmt.format(date);
}

export function formatNYDate(date) {
  return new Intl.DateTimeFormat('zh-CN', {
    timeZone: NY_TZ,
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    weekday: 'short',
  }).format(date);
}

export function formatLocalTime(date) {
  return new Intl.DateTimeFormat('zh-CN', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hourCycle: 'h23',
  }).format(date);
}

export function formatLocalHM(date) {
  return new Intl.DateTimeFormat('zh-CN', {
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).format(date);
}

export function formatLocalDate(date) {
  return new Intl.DateTimeFormat('zh-CN', {
    month: '2-digit',
    day: '2-digit',
    weekday: 'short',
  }).format(date);
}

export function getLocalZoneInfo(date = new Date()) {
  let zone = 'Local';
  try {
    zone = Intl.DateTimeFormat().resolvedOptions().timeZone || 'Local';
  } catch {
    zone = 'Local';
  }
  const offset = -date.getTimezoneOffset();
  const sign = offset >= 0 ? '+' : '-';
  const abs = Math.abs(offset);
  const label = `UTC${sign}${String(Math.floor(abs / 60)).padStart(2, '0')}:${String(abs % 60).padStart(2, '0')}`;
  return { zone, offsetLabel: label };
}

export function formatCountdown(ms) {
  const total = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  return [h, m, s].map((n) => String(n).padStart(2, '0')).join(':');
}

export function formatMinutesDuration(mins) {
  if (mins < 60) return `${mins} 分钟`;
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return m ? `${h} 小时 ${m} 分钟` : `${h} 小时`;
}

/* ------------------------------------------------------------------ */
/* Session windows — all anchored to New York time                     */
/* ------------------------------------------------------------------ */

export const WINDOW_TYPES = {
  killzone: { label: 'Killzone 窗口', color: '#2563a8', short: 'Killzone' },
  silver: { label: 'Silver Bullet 银弹', color: '#b7791f', short: 'Silver Bullet' },
  macro: { label: 'ICT Macro 宏观窗口', color: '#6b46c1', short: 'Macro' },
};

export const SESSION_WINDOWS = [
  // Killzones (baseline set used across this site)
  {
    id: 'asia',
    type: 'killzone',
    name: '亚洲时段',
    nameEn: 'Asian Killzone',
    start: 20 * 60,
    end: 24 * 60,
    role: '构筑亚洲区间；为伦敦时段的扫荡积累止损单。不同来源常用 19:00–22:00 或 20:00–22:00，本工具采用 20:00–00:00 基准口径。',
  },
  {
    id: 'london',
    type: 'killzone',
    name: '伦敦开盘窗口',
    nameEn: 'London Open Killzone',
    start: 2 * 60,
    end: 5 * 60,
    role: '各来源共识度最高的窗口；常出现犹大摆动与当日第一波主要位移。',
  },
  {
    id: 'ny-am',
    type: 'killzone',
    name: '纽约早盘窗口',
    nameEn: 'New York AM Killzone',
    start: 7 * 60,
    end: 10 * 60,
    role: '包含 08:30 美国数据与 09:30 美股开盘；反转与延续都常见。部分来源使用 08:30–11:00。',
  },
  {
    id: 'london-close',
    type: 'killzone',
    name: '伦敦收盘窗口',
    nameEn: 'London Close Killzone',
    start: 10 * 60,
    end: 12 * 60,
    role: '伦敦时段收尾，常见延续或回撤；包含 10:00–11:00 的 AM 银弹窗口。',
  },
  {
    id: 'ny-pm',
    type: 'killzone',
    name: '纽约午盘窗口',
    nameEn: 'New York PM Killzone',
    start: 13 * 60 + 30,
    end: 16 * 60,
    role: '午后延续或反转；包含 14:00–15:00 的 PM 银弹窗口。作为常用补充窗口列出。',
  },

  // Silver Bullet
  {
    id: 'sb-london',
    type: 'silver',
    name: '伦敦银弹',
    nameEn: 'London Silver Bullet',
    start: 3 * 60,
    end: 4 * 60,
    role: '窗口内寻找与 HTF 目标同向的扫荡、位移与第一个 FVG 回踩机会。',
  },
  {
    id: 'sb-am',
    type: 'silver',
    name: '纽约早盘银弹',
    nameEn: 'New York AM Silver Bullet',
    start: 10 * 60,
    end: 11 * 60,
    role: '最常被学习的银弹窗口，位于 9:30 美股开盘后；与 09:50–10:10 宏观窗口部分重叠。',
  },
  {
    id: 'sb-pm',
    type: 'silver',
    name: '纽约午盘银弹',
    nameEn: 'New York PM Silver Bullet',
    start: 14 * 60,
    end: 15 * 60,
    role: '下午窗口为 14:00–15:00（不是 15:00–16:00），等待窗口内首个有效 FVG 的回踩。',
  },

  // Macros
  {
    id: 'macro-l1',
    type: 'macro',
    name: '伦敦宏观 1',
    nameEn: 'London Macro 1',
    start: 2 * 60 + 33,
    end: 3 * 60,
    role: '伦敦开盘前的短时检查点，常见对亚洲区间一侧的试探。',
  },
  {
    id: 'macro-l2',
    type: 'macro',
    name: '伦敦宏观 2',
    nameEn: 'London Macro 2',
    start: 4 * 60 + 3,
    end: 4 * 60 + 30,
    role: '伦敦时段中段的短时窗口，关注扫荡与失衡回补。',
  },
  {
    id: 'macro-ny1',
    type: 'macro',
    name: '纽约盘前宏观',
    nameEn: 'NY Pre-open Macro',
    start: 8 * 60 + 50,
    end: 9 * 60 + 10,
    role: '跨越 09:00，美股开盘前的准备与扫荡检查点。',
  },
  {
    id: 'macro-ny2',
    type: 'macro',
    name: '纽约早盘宏观 1',
    nameEn: 'NY AM Macro 1',
    start: 9 * 60 + 50,
    end: 10 * 60 + 10,
    role: '跨越 10:00，指数交易者最常关注的宏观窗口之一。',
  },
  {
    id: 'macro-ny3',
    type: 'macro',
    name: '纽约早盘宏观 2',
    nameEn: 'NY AM Macro 2',
    start: 10 * 60 + 50,
    end: 11 * 60 + 10,
    role: '跨越 11:00，常与伦敦定盘时间重合。',
  },
  {
    id: 'macro-lunch',
    type: 'macro',
    name: '午间宏观',
    nameEn: 'Lunch Macro',
    start: 11 * 60 + 50,
    end: 12 * 60 + 10,
    role: '进入纽约午盘清淡时段的检查点。',
  },
  {
    id: 'macro-pm',
    type: 'macro',
    name: '纽约午后宏观',
    nameEn: 'NY PM Macro',
    start: 13 * 60 + 10,
    end: 13 * 60 + 40,
    role: '午盘结束前后的方向选择检查点。',
  },
  {
    id: 'macro-last',
    type: 'macro',
    name: '尾盘宏观',
    nameEn: 'Last Hour Macro',
    start: 15 * 60 + 15,
    end: 15 * 60 + 45,
    role: '美股尾盘，常见日高/日低的测试或收尾。',
  },
];

export function isWindowActive(win, nowMinutes) {
  return nowMinutes >= win.start && nowMinutes < win.end;
}

/**
 * Returns active windows and the next upcoming window for the current NY minute.
 */
export function getSessionState(nowMinutes) {
  const active = SESSION_WINDOWS.filter((w) => isWindowActive(w, nowMinutes));
  let next = null;
  for (const w of SESSION_WINDOWS) {
    if (isWindowActive(w, nowMinutes)) continue;
    const diff = nowMinutes < w.start ? w.start - nowMinutes : 1440 - nowMinutes + w.start;
    if (!next || diff < next.diff) next = { ...w, diff };
  }
  return { active, next };
}

/** Is the futures/FX week open? Sunday 18:00 ET through Friday 17:00 ET. */
export function isMarketOpenNY(p) {
  const { weekdayIndex, minutes } = p;
  if (weekdayIndex === 6) return false;
  if (weekdayIndex === 0) return minutes >= 18 * 60;
  if (weekdayIndex === 5) return minutes < 17 * 60;
  return true;
}

/** Convert a session window on a given NY calendar date to local Date objects. */
export function getWindowLocalTimes(win, nyDateParts) {
  const { year, month, day } = nyDateParts;
  const start = nyWallTimeToDate(year, month, day, win.start);
  const end = nyWallTimeToDate(year, month, day, win.end);
  return { start, end };
}

/** DST helper: whether New York is currently on daylight time. */
export function isNYDST(date = new Date()) {
  return nyOffsetMinutes(date) === -240;
}
