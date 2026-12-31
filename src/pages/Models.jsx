import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  CalendarDays,
  Check,
  CheckCircle2,
  Circle,
  Clock3,
  Layers3,
  Printer,
  ShieldCheck,
  Target,
  XCircle,
} from 'lucide-react';
import { Reveal } from '../components/ui.jsx';
import { models, planTemplate } from '../data/models.js';

function Dots({ n }) {
  return (
    <span className="difficulty-dots" aria-label={`难度 ${n} / 5`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <span key={i} className={i <= n ? 'on' : ''} />
      ))}
    </span>
  );
}

export default function Models() {
  const [activeId, setActiveId] = useState(models[0].id);
  const [checked, setChecked] = useState({});
  const active = models.find((m) => m.id === activeId) || models[0];

  const toggleCheck = (key) => setChecked((prev) => ({ ...prev, [key]: !prev[key] }));
  const checkedCount = active.checklist.filter((_, i) => checked[`${active.id}-${i}`]).length;

  return (
    <div className="page models-page">
      <section className="page-hero models-hero">
        <div className="container">
          <div className="breadcrumb">
            <Link to="/">首页</Link>
            <span>/</span>
            <span>模型手册</span>
          </div>
          <div className="models-hero-grid">
            <div>
              <span className="eyebrow light">PLAYBOOK · 模型手册</span>
              <h1>
                四个模型，
                <br />
                先选一个练 60 天。
              </h1>
              <p className="page-hero-lead">
                这里没有“万能模型”。每一张卡片都把规则压缩成可执行的步骤：入场、止损、目标、失效条件与检查清单。先选一个适合你作息与性格的模型，用足够多的样本把它练成流程，再考虑扩展。
              </p>
            </div>
            <div className="models-hero-note">
              <ShieldCheck size={22} />
              <div>
                <strong>使用原则</strong>
                <p>模型是观察框架，不是盈利保证。所有规则都需要你在真实成本、足够样本与样本外数据上自行验证；完整来源与批判性讨论见「证据与来源」。</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section models-section">
        <div className="container">
          <div className="model-tabs" role="tablist" aria-label="选择交易模型">
            {models.map((m) => (
              <button
                key={m.id}
                type="button"
                role="tab"
                aria-selected={activeId === m.id}
                className={`model-tab ${activeId === m.id ? 'active' : ''}`}
                style={{ '--accent': m.accent }}
                onClick={() => setActiveId(m.id)}
              >
                <span className="model-tab-code">{m.code}</span>
                <span className="model-tab-en">{m.nameEn}</span>
                <strong>{m.name}</strong>
                <span className="model-tab-type">{m.type}</span>
                <span className="model-tab-foot">
                  <Dots n={m.difficulty} />
                  <span>{m.frequency}</span>
                </span>
              </button>
            ))}
          </div>

          <div className="model-detail" style={{ '--accent': active.accent }} key={active.id}>
            <div className="model-detail-main">
              <div className="md-head">
                <div>
                  <span className="md-code">
                    {active.code} · {active.nameEn}
                  </span>
                  <h2>{active.name}</h2>
                  <p className="md-tagline">{active.tagline}</p>
                </div>
                <div className="md-meta">
                  <span>
                    <Layers3 size={15} /> {active.type}
                  </span>
                  <span>
                    <Clock3 size={15} /> {active.timeframe}
                  </span>
                  <span>
                    <CalendarDays size={15} /> {active.windows}
                  </span>
                  <span>
                    难度 <Dots n={active.difficulty} />
                  </span>
                </div>
              </div>

              <div className="md-thesis">
                <span className="md-label">核心逻辑 · THESIS</span>
                <p>{active.thesis}</p>
              </div>

              <div className="md-steps">
                <span className="md-label">逐步流程 · STEP BY STEP</span>
                <div className="md-step-list">
                  {active.steps.map((s, i) => (
                    <div className="md-step" key={i}>
                      <span className="md-step-num">{i + 1}</span>
                      <div>
                        <h4>{s.title}</h4>
                        <p>{s.body}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="md-rules">
                <div className="md-rule">
                  <span className="md-rule-label">入场 · Entry</span>
                  <p>{active.entry}</p>
                </div>
                <div className="md-rule">
                  <span className="md-rule-label stop">止损 · Stop</span>
                  <p>{active.stop}</p>
                </div>
                <div className="md-rule">
                  <span className="md-rule-label target">目标 · Target</span>
                  <p>{active.target}</p>
                </div>
                <div className="md-rule">
                  <span className="md-rule-label invalid">失效 · Invalidation</span>
                  <p>{active.invalidation}</p>
                </div>
              </div>

              <div className="md-fit">
                <div className="md-fit-box good">
                  <span>
                    <CheckCircle2 size={16} /> 适合谁
                  </span>
                  <p>{active.bestFor}</p>
                </div>
                <div className="md-fit-box bad">
                  <span>
                    <XCircle size={16} /> 什么时候不做
                  </span>
                  <p>{active.avoid}</p>
                </div>
              </div>

              <div className="md-actions">
                <Link to={`/learn/${active.lessonId}`} className="btn btn-dark">
                  <BookOpen size={16} /> 查看完整课程
                </Link>
                <Link to="/tools?tab=checklist" className="btn btn-outline">
                  打开交易检查清单 <ArrowRight size={16} />
                </Link>
              </div>
            </div>

            <aside className="model-detail-side">
              <div className="model-checklist-card">
                <div className="mcc-head">
                  <div>
                    <span className="md-label">CHECKLIST · 入场前检查</span>
                    <h3>逐项确认，不达标就不做</h3>
                  </div>
                  <span className="mcc-count">
                    {checkedCount}/{active.checklist.length}
                  </span>
                </div>
                <div className="mcc-bar">
                  <span style={{ width: `${(checkedCount / active.checklist.length) * 100}%` }} />
                </div>
                <ul className="mcc-list">
                  {active.checklist.map((item, i) => {
                    const key = `${active.id}-${i}`;
                    const on = !!checked[key];
                    return (
                      <li key={i}>
                        <button type="button" className={`mcc-item ${on ? 'on' : ''}`} onClick={() => toggleCheck(key)} aria-pressed={on}>
                          <span className="mcc-box">{on ? <Check size={13} strokeWidth={3} /> : <Circle size={13} />}</span>
                          <span>{item}</span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
                <div className={`mcc-verdict ${checkedCount === active.checklist.length ? 'ready' : ''}`}>
                  {checkedCount === active.checklist.length ? (
                    <>
                      <CheckCircle2 size={16} /> 清单全部满足。仍请确认仓位与最大亏损后再执行。
                    </>
                  ) : (
                    <>
                      <AlertTriangle size={16} /> 还有 {active.checklist.length - checkedCount} 项未确认——等待，不追单。
                    </>
                  )}
                </div>
                <button type="button" className="text-btn mcc-reset" onClick={() => setChecked({})}>
                  重置勾选
                </button>
              </div>

              <div className="model-print-card">
                <span className="md-label">PRINT · 打印速查</span>
                <p>把当前模型与一页纸计划模板打印出来，贴在桌前，回放与复盘时逐项核对。</p>
                <button type="button" className="btn btn-outline btn-block" onClick={() => window.print()}>
                  <Printer size={16} /> 打印本页 / 存为 PDF
                </button>
              </div>
            </aside>
          </div>
        </div>
      </section>

      <section className="section plan-section" id="plan">
        <div className="container">
          <div className="plan-head">
            <div>
              <span className="eyebrow">ONE-PAGE PLAN</span>
              <h2 className="section-title">{planTemplate.title}</h2>
              <p>{planTemplate.intro}</p>
            </div>
            <button type="button" className="btn btn-outline desktop-only" onClick={() => window.print()}>
              <Printer size={16} /> 打印计划模板
            </button>
          </div>
          <div className="plan-grid">
            {planTemplate.blocks.map((b, i) => (
              <Reveal className="plan-block" key={i} delay={i * 60}>
                <span className="plan-block-num">{String(i + 1).padStart(2, '0')}</span>
                <h3>{b.heading}</h3>
                <ul>
                  {b.items.map((item, j) => (
                    <li key={j}>
                      <span className="plan-line" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </Reveal>
            ))}
          </div>
          <div className="plan-foot">
            <Target size={18} />
            <p>
              <strong>提示：</strong>计划写下来才有约束力。盘前填写“今日计划”，盘后只填写“盘后复盘”；不要因为当天的亏损或盈利去修改你的风险上限与主模型规则。
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
