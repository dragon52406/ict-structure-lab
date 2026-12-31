import { useMemo, useState } from 'react';
import { AlertTriangle, Calculator, CheckCircle2, Info, ShieldCheck } from 'lucide-react';

const PRESETS = [
  {
    id: 'mnq',
    name: '微型纳指 MNQ',
    en: 'Micro E-mini Nasdaq-100',
    valuePerUnit: 2,
    unitKind: 'point',
    unitName: '点',
    sizeUnit: '手',
    minStep: 1,
    decimals: 2,
    defaults: { entry: 20000, stop: 19960, target: 20080 },
    spec: '每点 $2 · 最小 1 手',
  },
  {
    id: 'mes',
    name: '微型标普 MES',
    en: 'Micro E-mini S&P 500',
    valuePerUnit: 5,
    unitKind: 'point',
    unitName: '点',
    sizeUnit: '手',
    minStep: 1,
    decimals: 2,
    defaults: { entry: 5800, stop: 5790, target: 5820 },
    spec: '每点 $5 · 最小 1 手',
  },
  {
    id: 'nq',
    name: '纳指期货 NQ',
    en: 'E-mini Nasdaq-100',
    valuePerUnit: 20,
    unitKind: 'point',
    unitName: '点',
    sizeUnit: '手',
    minStep: 1,
    decimals: 2,
    defaults: { entry: 20000, stop: 19960, target: 20080 },
    spec: '每点 $20 · 最小 1 手',
  },
  {
    id: 'es',
    name: '标普期货 ES',
    en: 'E-mini S&P 500',
    valuePerUnit: 50,
    unitKind: 'point',
    unitName: '点',
    sizeUnit: '手',
    minStep: 1,
    decimals: 2,
    defaults: { entry: 5800, stop: 5790, target: 5820 },
    spec: '每点 $50 · 最小 1 手',
  },
  {
    id: 'fx',
    name: '外汇标准手（USD 报价）',
    en: 'FX major · USD quote',
    valuePerUnit: 10,
    unitKind: 'pip',
    unitName: 'pips',
    sizeUnit: '手',
    minStep: 0.01,
    decimals: 4,
    defaults: { entry: 1.08, stop: 1.078, target: 1.084 },
    spec: '每 pip $10（pip = 0.0001）· 最小 0.01 手',
  },
  {
    id: 'xau',
    name: '黄金 XAUUSD（标准手）',
    en: 'Gold · 100 oz lot',
    valuePerUnit: 100,
    unitKind: 'point',
    unitName: '美元价格变动',
    sizeUnit: '手',
    minStep: 0.01,
    decimals: 2,
    defaults: { entry: 2600, stop: 2595, target: 2610 },
    spec: '每 $1 价格变动 $100 · 最小 0.01 手',
  },
  {
    id: 'custom',
    name: '自定义合约',
    en: 'Custom instrument',
    valuePerUnit: 1,
    unitKind: 'point',
    unitName: '点',
    sizeUnit: '单位',
    minStep: 0.01,
    decimals: 2,
    defaults: { entry: 100, stop: 98, target: 104 },
    spec: '自行填写每点价值',
  },
];

const fmtMoney = (n) =>
  Number.isFinite(n)
    ? n.toLocaleString('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 2 })
    : '—';
const fmtNum = (n, digits = 2) =>
  Number.isFinite(n) ? n.toLocaleString('en-US', { maximumFractionDigits: digits }) : '—';

export default function PositionCalculator() {
  const [presetId, setPresetId] = useState('mnq');
  const [account, setAccount] = useState(10000);
  const [riskPct, setRiskPct] = useState(1);
  const [customValue, setCustomValue] = useState(10);
  const [prices, setPrices] = useState({ entry: 20000, stop: 19960, target: 20080 });
  const preset = PRESETS.find((p) => p.id === presetId) || PRESETS[0];

  const selectPreset = (id) => {
    const next = PRESETS.find((p) => p.id === id);
    if (!next) return;
    setPresetId(id);
    setPrices(next.defaults);
  };

  const updatePrice = (key, value) => setPrices((prev) => ({ ...prev, [key]: value }));

  const result = useMemo(() => {
    const equity = Number(account);
    const risk = Number(riskPct);
    const entry = Number(prices.entry);
    const stop = Number(prices.stop);
    const target = Number(prices.target);
    const valuePerUnit = presetId === 'custom' ? Number(customValue) : preset.valuePerUnit;

    if (![equity, risk, entry, stop, target, valuePerUnit].every(Number.isFinite) || equity <= 0 || risk <= 0 || valuePerUnit <= 0) {
      return { error: '请填写所有字段，并确保账户、风险比例与每点价值大于 0。' };
    }
    if (entry === stop) return { error: '入场价与止损价不能相同。' };

    const riskAmount = equity * (risk / 100);
    const direction = stop < entry ? 'long' : 'short';
    const rawStopDist = Math.abs(entry - stop);
    const stopUnits = preset.unitKind === 'pip' ? rawStopDist / 0.0001 : rawStopDist;
    const targetValid = direction === 'long' ? target > entry : target < entry;
    const targetUnits = targetValid ? (preset.unitKind === 'pip' ? Math.abs(target - entry) / 0.0001 : Math.abs(target - entry)) : 0;

    const riskPerOne = stopUnits * valuePerUnit;
    const rawSize = riskPerOne > 0 ? riskAmount / riskPerOne : 0;
    const executable = Math.floor((rawSize + 1e-9) / preset.minStep) * preset.minStep;
    const actualRisk = executable * riskPerOne;
    const potentialProfit = executable * targetUnits * valuePerUnit;
    const rr = targetValid && rawStopDist > 0 ? Math.abs(target - entry) / rawStopDist : 0;
    const breakeven = rr > 0 ? 1 / (1 + rr) : 0;

    return {
      direction,
      riskAmount,
      rawStopDist,
      stopUnits,
      targetUnits,
      targetValid,
      riskPerOne,
      rawSize,
      executable: Number(executable.toFixed(4)),
      actualRisk,
      potentialProfit,
      rr,
      breakeven,
      target,
    };
  }, [account, riskPct, prices, presetId, customValue, preset]);

  const steps = [
    `单笔风险金额 = ${fmtMoney(Number(account) || 0)} × ${Number(riskPct) || 0}% = ${fmtMoney(result.riskAmount || 0)}`,
    `止损距离 = |入场 − 止损| = ${result.stopUnits !== undefined ? fmtNum(result.stopUnits, preset.unitKind === 'pip' ? 1 : 2) : '—'} ${preset.unitName}`,
    `每 ${preset.sizeUnit} 风险 = 止损距离 × 每单位价值${presetId === 'custom' ? `（$${Number(customValue) || 0}）` : `（$${preset.valuePerUnit}）`} = ${fmtMoney(result.riskPerOne || 0)}`,
    `理论仓位 = 风险金额 ÷ 每 ${preset.sizeUnit} 风险 = ${fmtNum(result.rawSize || 0, 2)} ${preset.sizeUnit}；按最小交易单位 ${preset.minStep} 向下取整 → ${fmtNum(result.executable || 0, 2)} ${preset.sizeUnit}`,
  ];

  return (
    <div className="tool-panel">
      <div className="tool-head">
        <div className="tool-head-icon">
          <Calculator size={22} />
        </div>
        <div>
          <span className="eyebrow">RISK CALCULATOR</span>
          <h2>仓位与风控计算器</h2>
          <p>先由结构确定止损，再根据账户权益与风险比例倒推仓位。任何输入变化都会实时重算。</p>
        </div>
      </div>

      <div className="tool-presets" role="tablist" aria-label="选择交易品种">
        {PRESETS.map((p) => (
          <button
            key={p.id}
            type="button"
            role="tab"
            aria-selected={presetId === p.id}
            className={`preset-chip ${presetId === p.id ? 'active' : ''}`}
            onClick={() => selectPreset(p.id)}
          >
            <strong>{p.name}</strong>
            <span>{p.spec}</span>
          </button>
        ))}
      </div>

      <div className="pos-grid">
        <div className="tool-form">
          <div className="form-row">
            <label htmlFor="pos-account">账户权益 · Account Equity（USD）</label>
            <input id="pos-account" type="number" min="0" step="100" value={account} onChange={(e) => setAccount(e.target.value === '' ? '' : Number(e.target.value))} />
          </div>
          <div className="form-row">
            <label htmlFor="pos-risk">单笔风险 · Risk per Trade（%）</label>
            <input id="pos-risk" type="number" min="0" max="100" step="0.05" value={riskPct} onChange={(e) => setRiskPct(e.target.value === '' ? '' : Number(e.target.value))} />
            <div className="quick-pills">
              {[0.25, 0.5, 1, 2].map((r) => (
                <button key={r} type="button" className={`quick-pill ${Number(riskPct) === r ? 'active' : ''}`} onClick={() => setRiskPct(r)}>
                  {r}%
                </button>
              ))}
            </div>
          </div>
          <div className="form-divider">
            <span>价格与结构</span>
            <em>{preset.name}</em>
          </div>
          <div className="form-row">
            <label htmlFor="pos-entry">入场价 · Entry（{preset.unitKind === 'pip' ? '如 1.0800' : '价格'}）</label>
            <input id="pos-entry" type="number" step="any" value={prices.entry} onChange={(e) => updatePrice('entry', e.target.value === '' ? '' : Number(e.target.value))} />
          </div>
          <div className="form-two">
            <div className="form-row">
              <label htmlFor="pos-stop">止损价 · Stop</label>
              <input id="pos-stop" type="number" step="any" value={prices.stop} onChange={(e) => updatePrice('stop', e.target.value === '' ? '' : Number(e.target.value))} />
            </div>
            <div className="form-row">
              <label htmlFor="pos-target">目标价 · Target</label>
              <input id="pos-target" type="number" step="any" value={prices.target} onChange={(e) => updatePrice('target', e.target.value === '' ? '' : Number(e.target.value))} />
            </div>
          </div>
          {presetId === 'custom' && (
            <div className="form-row">
              <label htmlFor="pos-value">每点 / 每单位价值（USD）</label>
              <input id="pos-value" type="number" min="0" step="any" value={customValue} onChange={(e) => setCustomValue(e.target.value === '' ? '' : Number(e.target.value))} />
            </div>
          )}
          <p className="form-note">
            <Info size={14} /> {preset.spec}。{preset.unitKind === 'pip' ? '外汇预设假设报价货币为 USD（如 EURUSD），非 USD 报价货币对的 pip 价值需换算。' : '期货与黄金请以你的经纪商/交易所合约规格为准。'}
          </p>
        </div>

        <div className="tool-output">
          {result.error ? (
            <div className="tool-error">
              <AlertTriangle size={18} /> {result.error}
            </div>
          ) : (
            <>
              <div className="pos-cards">
                <div className="pos-card">
                  <span>单笔风险金额</span>
                  <strong>{fmtMoney(result.riskAmount)}</strong>
                  <em>Risk Amount</em>
                </div>
                <div className="pos-card highlight">
                  <span>建议仓位</span>
                  <strong>
                    {fmtNum(result.executable, 2)} <small>{preset.sizeUnit}</small>
                  </strong>
                  <em>
                    理论 {fmtNum(result.rawSize, 2)} {preset.sizeUnit}，向下取整
                  </em>
                </div>
                <div className="pos-card">
                  <span>实际风险 / 潜在盈利</span>
                  <strong>
                    {fmtMoney(result.actualRisk)} <small>/ {fmtMoney(result.potentialProfit)}</small>
                  </strong>
                  <em>Actual Risk / Reward</em>
                </div>
                <div className={`pos-card ${result.rr >= 2 ? 'good' : 'warn'}`}>
                  <span>盈亏比 · R:R</span>
                  <strong>{result.rr > 0 ? `1 : ${result.rr.toFixed(2)}` : '—'}</strong>
                  <em>{result.rr > 0 ? `盈亏平衡胜率 ${(result.breakeven * 100).toFixed(1)}%` : '目标位置无效'}</em>
                </div>
              </div>

              {result.executable === 0 && (
                <div className="tool-warning">
                  <AlertTriangle size={17} />
                  <div>
                    <strong>按最小交易单位，这笔交易仍然超出风险上限。</strong>
                    <span>
                      每 {preset.minStep} {preset.sizeUnit}的风险已经是 {fmtMoney(result.riskPerOne * preset.minStep)}，超过你设定的 {fmtMoney(result.riskAmount)}。请等待更近的入场、缩小止损距离，或放弃该机会——不要为了能下单而放大风险。
                    </span>
                  </div>
                </div>
              )}
              {!result.targetValid && (
                <div className="tool-warning">
                  <AlertTriangle size={17} />
                  <div>
                    <strong>目标价位于入场价的同侧。</strong>
                    <span>
                      当前方向被判定为{result.direction === 'long' ? '做多（止损低于入场）' : '做空（止损高于入场）'}，目标价应在入场价的
                      {result.direction === 'long' ? '上方' : '下方'}。请检查入场、止损与目标。
                    </span>
                  </div>
                </div>
              )}
              {result.targetValid && result.rr < 2 && result.executable > 0 && (
                <div className="tool-warning soft">
                  <AlertTriangle size={17} />
                  <div>
                    <strong>盈亏比低于 2R。</strong>
                    <span>不是绝对不能做，但你需要更高的胜率才能长期盈利。若目标已经接近流动性池，考虑等待更优的回踩入场。</span>
                  </div>
                </div>
              )}

              {/* visual R:R bar */}
              <div className="rr-visual">
                <div className="rr-visual-head">
                  <span>风险可视化（实际仓位）</span>
                  <em>风险 {fmtMoney(result.actualRisk)} · 回报 {fmtMoney(result.potentialProfit)}</em>
                </div>
                <div className="rr-bar">
                  <div className="rr-bar-risk" style={{ flex: Math.max(1, result.actualRisk) }}>
                    <span>风险 1R</span>
                  </div>
                  <div className="rr-bar-reward" style={{ flex: Math.max(0.01, result.potentialProfit) }}>
                    <span>{result.rr > 0 ? `回报 ${result.rr.toFixed(2)}R` : '目标无效'}</span>
                  </div>
                </div>
              </div>

              <div className="calc-steps">
                <span className="calc-steps-title">
                  <ShieldCheck size={15} /> 计算过程
                </span>
                <ol>
                  {steps.map((s, i) => (
                    <li key={i}>{s}</li>
                  ))}
                </ol>
              </div>
            </>
          )}
          <div className="tool-tip">
            <CheckCircle2 size={15} />
            <span>
              <strong>记住顺序：</strong>结构 → 止损 → 风险金额 → 仓位。永远不要先决定手数，再倒推止损放在哪里。
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
