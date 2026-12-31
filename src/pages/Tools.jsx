import { useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { BarChart3, Calculator, Gauge, ListChecks, ShieldAlert, Timer } from 'lucide-react';
import KillzoneClock from '../components/KillzoneClock.jsx';
import PositionCalculator from '../components/tools/PositionCalculator.jsx';
import ChecklistTool from '../components/tools/ChecklistTool.jsx';
import ExpectancyLab from '../components/tools/ExpectancyLab.jsx';
import OteCalculator from '../components/tools/OteCalculator.jsx';

const TABS = [
  { id: 'clock', label: '时段时钟', en: 'Killzone Clock', icon: Timer, desc: '纽约 / 本地时间 · 窗口状态' },
  { id: 'position', label: '仓位与风控', en: 'Risk Calculator', icon: Calculator, desc: '按结构止损倒推仓位' },
  { id: 'checklist', label: '交易检查清单', en: 'Checklist', icon: ListChecks, desc: '入场前 14 项纪律检查' },
  { id: 'expectancy', label: '期望值实验室', en: 'Expectancy Lab', icon: Gauge, desc: '模拟资金曲线与回撤' },
  { id: 'ote', label: 'OTE 计算器', en: 'Dealing Range', icon: BarChart3, desc: '均衡线 · 溢价折价 · OTE' },
];

const VALID = new Set(TABS.map((t) => t.id));

export default function Tools() {
  const [searchParams, setSearchParams] = useSearchParams();
  const tabParam = searchParams.get('tab');
  const active = VALID.has(tabParam) ? tabParam : 'clock';

  useEffect(() => {
    if (tabParam && !VALID.has(tabParam)) {
      setSearchParams({ tab: 'clock' }, { replace: true });
    }
  }, [tabParam, setSearchParams]);

  const selectTab = (id) => {
    setSearchParams({ tab: id });
  };

  return (
    <div className="page tools-page">
      <section className="page-hero tools-hero">
        <div className="container">
          <div className="breadcrumb">
            <Link to="/">首页</Link>
            <span>/</span>
            <span>交易台</span>
          </div>
          <span className="eyebrow light">TRADING DESK · 交易台</span>
          <h1>
            五个工具，
            <br />
            把抽象概念变成即时反馈。
          </h1>
          <p className="page-hero-lead">
            时段时钟自动处理纽约夏令时；仓位计算器从结构止损倒推仓位；检查清单在风控项未通过时直接否决交易；期望值实验室模拟 200 条资金曲线；OTE 计算器把处理区间变成可读的价格带。
          </p>
          <div className="tools-hero-note">
            <ShieldAlert size={16} />
            所有工具仅用于学习与练习，计算结果不构成投资建议。模拟与历史结果不代表未来收益。
          </div>
        </div>
      </section>

      <section className="tools-main">
        <div className="container">
          <div className="tools-tabs" role="tablist" aria-label="交易台工具">
            {TABS.map((t) => {
              const Icon = t.icon;
              return (
                <button
                  key={t.id}
                  type="button"
                  role="tab"
                  aria-selected={active === t.id}
                  className={`tools-tab ${active === t.id ? 'active' : ''}`}
                  onClick={() => selectTab(t.id)}
                >
                  <span className="tools-tab-icon">
                    <Icon size={20} strokeWidth={1.8} />
                  </span>
                  <span className="tools-tab-text">
                    <strong>{t.label}</strong>
                    <em>{t.en}</em>
                    <span>{t.desc}</span>
                  </span>
                </button>
              );
            })}
          </div>

          <div className="tools-panel-wrap">
            {active === 'clock' && <KillzoneClock />}
            {active === 'position' && <PositionCalculator />}
            {active === 'checklist' && <ChecklistTool />}
            {active === 'expectancy' && <ExpectancyLab />}
            {active === 'ote' && <OteCalculator />}
          </div>

          <div className="tools-crosslinks">
            <div>
              <strong>还不熟悉这些工具背后的概念？</strong>
              <p>先读对应的课程，再回来用工具练习，会比单纯套公式更有收获。</p>
            </div>
            <div className="tools-crosslinks-links">
              <Link to="/learn/killzones" className="text-link">
                时间与 Killzone <span>→</span>
              </Link>
              <Link to="/learn/position-sizing" className="text-link">
                仓位计算 <span>→</span>
              </Link>
              <Link to="/learn/journal-routine" className="text-link">
                日志与日常流程 <span>→</span>
              </Link>
              <Link to="/learn/ote" className="text-link">
                OTE 最优入场 <span>→</span>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
