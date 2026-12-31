import { useMemo } from 'react';
import { AlertTriangle, Check, CheckCircle2, ListChecks, RotateCcw, ShieldAlert, X } from 'lucide-react';
import { checklistGroups, checklistTotal } from '../../data/checklist.js';
import { useProgress } from '../../lib/progress.jsx';
import { ProgressRing } from '../ui.jsx';

export default function ChecklistTool() {
  const { checklist, setChecklistItem, resetChecklist } = useProgress();

  const summary = useMemo(() => {
    let totalDone = 0;
    let setupDone = 0;
    let riskDone = 0;
    const missingRisk = [];
    checklistGroups.forEach((g) => {
      g.items.forEach((item) => {
        if (checklist[item.id]) {
          totalDone += 1;
          if (g.id === 'setup') setupDone += 1;
          else riskDone += 1;
        } else if (g.id === 'risk') {
          missingRisk.push(item.text);
        }
      });
    });
    return { totalDone, setupDone, riskDone, missingRisk };
  }, [checklist]);

  const pct = (summary.totalDone / checklistTotal) * 100;
  const allDone = summary.totalDone === checklistTotal;
  const riskTotal = checklistGroups.find((g) => g.id === 'risk').items.length;
  let verdict;
  if (allDone) {
    verdict = {
      tone: 'ready',
      icon: CheckCircle2,
      title: '清单全部满足——可以按计划执行。',
      text: '这仍然不保证盈利。执行后按规则管理，接受这笔交易可能亏损。',
    };
  } else if (summary.riskDone < riskTotal) {
    verdict = {
      tone: 'danger',
      icon: ShieldAlert,
      title: `风控与纪律项还有 ${riskTotal - summary.riskDone} 项未确认——现在不能入场。`,
      text: '缺少任何一项风控确认，潜在亏损就可能超出你的计划。先处理这些项目，而不是先下单。',
    };
  } else if (pct < 70) {
    verdict = {
      tone: 'wait',
      icon: AlertTriangle,
      title: '方向与模型条件尚未齐备——继续等待。',
      text: `还差 ${checklistTotal - summary.totalDone} 项。没有确认的项，本身就是“不交易”的理由。`,
    };
  } else {
    verdict = {
      tone: 'nearly',
      icon: AlertTriangle,
      title: `只差 ${checklistTotal - summary.totalDone} 项——补齐之前先不要入场。`,
      text: '不要因为“已经满足大部分”就降低标准；交易的优势往往来自放弃那些不够干净的机会。',
    };
  }
  const VerdictIcon = verdict.icon;

  return (
    <div className="tool-panel">
      <div className="tool-head">
        <div className="tool-head-icon">
          <ListChecks size={22} />
        </div>
        <div>
          <span className="eyebrow">PRE-TRADE CHECKLIST</span>
          <h2>交易前检查清单</h2>
          <p>14 项检查分成“方向与模型”和“风控与纪律”两组。每次入场前逐项确认；未完成的风控项会直接否决本次交易。</p>
        </div>
      </div>

      <div className="cl-top">
        <div className="cl-progress-card">
          <ProgressRing value={pct} size={86} stroke={8} color={allDone ? '#0f6b4d' : '#d6a449'} track="rgba(15,43,33,0.1)" />
          <div>
            <span>已确认项目</span>
            <strong>
              {summary.totalDone} <em>/ {checklistTotal}</em>
            </strong>
            <small>
              方向与模型 {summary.setupDone}/7 · 风控与纪律 {summary.riskDone}/{riskTotal}
            </small>
          </div>
        </div>
        <div className={`cl-verdict ${verdict.tone}`}>
          <VerdictIcon size={22} />
          <div>
            <strong>{verdict.title}</strong>
            <p>{verdict.text}</p>
          </div>
        </div>
        <button type="button" className="btn btn-outline btn-sm cl-reset" onClick={resetChecklist}>
          <RotateCcw size={14} /> 重置清单
        </button>
      </div>

      <div className="cl-groups">
        {checklistGroups.map((g) => {
          const done = g.items.filter((it) => checklist[it.id]).length;
          return (
            <div className="cl-group" key={g.id} style={{ '--group-color': g.color }}>
              <div className="cl-group-head">
                <div>
                  <span className="cl-group-en">{g.titleEn}</span>
                  <h3>{g.title}</h3>
                </div>
                <span className="cl-group-count">
                  {done}/{g.items.length}
                </span>
              </div>
              <div className="cl-group-bar">
                <span style={{ width: `${(done / g.items.length) * 100}%` }} />
              </div>
              <ul className="cl-items">
                {g.items.map((item) => {
                  const on = !!checklist[item.id];
                  return (
                    <li key={item.id}>
                      <button type="button" className={`cl-item ${on ? 'on' : ''}`} onClick={() => setChecklistItem(item.id, !on)} aria-pressed={on}>
                        <span className="cl-box">{on ? <Check size={14} strokeWidth={3} /> : <X size={13} />}</span>
                        <span>{item.text}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          );
        })}
      </div>

      <div className="tool-tip">
        <CheckCircle2 size={15} />
        <span>
          <strong>使用建议：</strong>这张清单保存在本机浏览器中，下次打开仍会保留。每笔交易前重置后再逐项确认；不要一次勾完后连续用于多笔交易。
        </span>
      </div>
    </div>
  );
}
