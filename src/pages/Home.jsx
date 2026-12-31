import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  BookOpenCheck,
  Calculator,
  CheckCircle2,
  Clock3,
  Compass,
  FileSearch,
  FlaskConical,
  Gauge,
  Layers,
  ListChecks,
  Search,
  ShieldAlert,
  Sparkles,
  Timer,
} from 'lucide-react';
import HeroChart from '../components/HeroChart.jsx';
import KillzoneClock from '../components/KillzoneClock.jsx';
import { ChapterIcon, ProgressRing, Reveal, SectionHead } from '../components/ui.jsx';
import { allLessons, chapters, quizBank, totalLessons, totalMinutes } from '../data/course/index.js';
import { glossaryCount } from '../data/glossary.js';
import { useProgress } from '../lib/progress.jsx';

const VALUES = [
  {
    icon: Compass,
    title: '先建立读图顺序',
    en: 'A repeatable reading process',
    desc: '不是把指标叠满屏幕，而是每次按“流动性 → 时间 → 结构 → 阵列 → 风险”的顺序读一张图。',
  },
  {
    icon: Layers,
    title: '每个概念都有图解',
    en: 'Original schematics',
    desc: '近 20 张原创 SVG 示意图把 FVG、OB、MSS、AMD、SMT、OTE 等结构拆开给你看，不靠截图猜。',
  },
  {
    icon: ListChecks,
    title: '从概念落到检查清单',
    en: 'From concept to checklist',
    desc: '四个主模型都配规则卡、入场/止损/目标、失效条件与交易前检查清单，方便直接用于回放与复盘。',
  },
  {
    icon: FlaskConical,
    title: '不回避证据与争议',
    en: 'Evidence over hype',
    desc: '把可观察的价格行为、统计假设与不可验证的叙事分开，读懂公开回测的结论与局限，再决定信什么。',
  },
];

const STEPS = [
  {
    n: '01',
    title: '建立语言',
    en: 'Speak the language',
    desc: '用 8 个模块把流动性、结构、PD Arrays、时间窗口与四个主模型串成一张完整地图。',
    link: '/learn',
    linkLabel: '进入课程体系',
  },
  {
    n: '02',
    title: '练一个模型',
    en: 'Drill one model',
    desc: '在 2022 模型、Silver Bullet、OB+FVG、Turtle Soup 中只选一个，用逐根回放积累样本。',
    link: '/models',
    linkLabel: '打开模型手册',
  },
  {
    n: '03',
    title: '用工具形成直觉',
    en: 'Build intuition',
    desc: '随时段时钟找窗口、用仓位计算器定风险、用期望值实验室理解连亏与回撤。',
    link: '/tools?tab=clock',
    linkLabel: '进入交易台',
  },
  {
    n: '04',
    title: '验证后再相信',
    en: 'Test before you trust',
    desc: '读完证据与来源，按 30 天计划回放、统计，用小风险前向测试，而不是把信念交给别人。',
    link: '/evidence',
    linkLabel: '查看证据与来源',
  },
];

const TOOLS = [
  { tab: 'clock', icon: Timer, name: '时段时钟', en: 'Killzone & Macro Clock', desc: '纽约 / 本地时间、当前窗口、下一窗口倒计时、时间旅行预览', tint: '#2563a8' },
  { tab: 'position', icon: Calculator, name: '仓位与风控计算器', en: 'Position & Risk Calculator', desc: '按账户、风险比例、入场止损目标，倒推仓位与盈亏比', tint: '#0f6b4d' },
  { tab: 'checklist', icon: ListChecks, name: '交易前检查清单', en: 'Pre-Trade Checklist', desc: '14 项检查，自动判断是否满足入场纪律，不达标就提醒等待', tint: '#b7791f' },
  { tab: 'expectancy', icon: Gauge, name: '期望值实验室', en: 'Expectancy Lab', desc: '模拟 200 笔交易，观察期望值、资金曲线与最大回撤', tint: '#6b46c1' },
  { tab: 'ote', icon: BarChart3, name: 'OTE 计算器', en: 'Dealing Range Calculator', desc: '输入高低点，一键得出均衡线、折价/溢价区与 OTE 带', tint: '#b91c1c' },
];

const GLOSSARY_PICKS = ['Liquidity', 'FVG', 'Order Block', 'MSS', 'CISD', 'BPR', 'Judas Swing', 'SMT', 'OTE', 'Killzone', 'Draw on Liquidity', 'Power of Three'];

export default function Home() {
  const { completedCount, isCompleted } = useProgress();
  const nextLesson = allLessons.find((l) => !isCompleted(l.id)) || allLessons[0];
  const ctaTo = completedCount > 0 ? `/learn/${nextLesson.id}` : '/learn';
  const ctaLabel = completedCount > 0 ? '继续学习' : '开始系统学习';
  const hours = (totalMinutes / 60).toFixed(1);

  return (
    <>
      {/* ---------------- HERO ---------------- */}
      <section className="home-hero">
        <div className="hero-orb hero-orb-1" />
        <div className="hero-orb hero-orb-2" />
        <div className="container hero-grid">
          <div className="hero-copy">
            <div className="hero-pill">
              <span className="live-dot" />
              中文 ICT 系统学习站
              <span className="hero-pill-sep">·</span>
              8 大模块 · {totalLessons} 节精讲
            </div>
            <h1>
              读懂价格，
              <br />
              <span className="hero-hl">从哪里来，</span>
              <br />
              要到哪里去。
            </h1>
            <p className="hero-lead">
              用中文系统学习 ICT 交易技术：流动性、市场结构、PD Arrays、时间窗口与可回测的交易模型。专业术语保留
              <strong> 中英双语</strong>，每一个概念都配原创图解、检查清单与互动工具。
            </p>
            <div className="hero-cta">
              <Link to={ctaTo} className="btn btn-gold btn-lg">
                {ctaLabel}
                <ArrowRight size={18} />
              </Link>
              <Link to="/tools?tab=clock" className="btn btn-ghost-light btn-lg">
                <Clock3 size={17} />
                打开交易台
              </Link>
            </div>
            <div className="hero-trust">
              <span>
                <CheckCircle2 size={15} /> 不卖信号 · 不用付费课
              </span>
              <span>
                <CheckCircle2 size={15} /> 原创图解 + 互动工具
              </span>
              <span>
                <CheckCircle2 size={15} /> 独立、非官方
              </span>
            </div>
            {completedCount > 0 && (
              <div className="hero-progress">
                <ProgressRing value={(completedCount / totalLessons) * 100} size={46} stroke={4} color="#e6b455" track="rgba(255,255,255,0.14)" />
                <div>
                  <strong>
                    已完成 {completedCount} / {totalLessons} 节
                  </strong>
                  <span>下一节：{nextLesson.title}</span>
                </div>
                <Link to="/learn" className="hero-progress-link">
                  查看进度 <ArrowRight size={14} />
                </Link>
              </div>
            )}
          </div>

          <div className="hero-visual">
            <div className="hero-float hero-float-a">
              <span className="hf-dot" />
              <div>
                <strong>Liquidity 流动性</strong>
                <em>止损单聚集处 = 价格的目标</em>
              </div>
            </div>
            <div className="hero-float hero-float-b">
              <Sparkles size={15} />
              <div>
                <strong>原创图解 · 中英术语</strong>
                <em>FVG / OB / MSS / OTE</em>
              </div>
            </div>
            <HeroChart />
          </div>
        </div>

        <div className="container">
          <div className="hero-stats">
            <div>
              <strong>8</strong>
              <span>大学习模块</span>
            </div>
            <div>
              <strong>{totalLessons}</strong>
              <span>节系统精讲</span>
            </div>
            <div>
              <strong>{hours}h</strong>
              <span>预计阅读时长</span>
            </div>
            <div>
              <strong>{glossaryCount}+</strong>
              <span>中英双语术语</span>
            </div>
            <div>
              <strong>5</strong>
              <span>个互动工具</span>
            </div>
            <div>
              <strong>{quizBank.length}</strong>
              <span>道自测题</span>
            </div>
          </div>
        </div>
      </section>

      {/* ---------------- VALUES ---------------- */}
      <section className="section values-section">
        <div className="container">
          <div className="values-grid">
            <Reveal className="values-lead">
              <span className="eyebrow">WHY THIS SITE</span>
              <h2 className="section-title">
                不是另一份
                <br />
                “收藏夹吃灰”的笔记
              </h2>
              <span className="section-title-en">Learn it. Draw it. Test it.</span>
              <p>
                互联网上关于 ICT 的内容不是太少，而是太多、太碎、口径互相矛盾。这个站点只做一件事：把 ICT
                整理成一条<strong>从概念到图表、从模型到验证</strong>的清晰路径。
              </p>
              <div className="values-quote">
                <span>“</span>
                先学会问：流动性在哪里？现在是什么时间？价格给出了什么证据？
              </div>
              <Link to="/learn/what-is-ict" className="text-link">
                从《ICT 是什么》开始 <ArrowRight size={15} />
              </Link>
            </Reveal>
            <div className="values-cards">
              {VALUES.map((v, i) => {
                const Icon = v.icon;
                return (
                  <Reveal key={v.title} className="value-card" delay={i * 70}>
                    <div className="value-icon">
                      <Icon size={22} strokeWidth={1.7} />
                    </div>
                    <span className="value-en">{v.en}</span>
                    <h3>{v.title}</h3>
                    <p>{v.desc}</p>
                  </Reveal>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* ---------------- PATH ---------------- */}
      <section className="section path-section">
        <div className="container">
          <SectionHead
            kicker="LEARNING PATH"
            title="四步，从看懂到能验证"
            titleEn="A calmer, more testable way to learn ICT"
            desc="不要从“今天做什么方向”开始，而是从建立语言开始。每一步都有明确的下一步和可检查的产出。"
            align="center"
          />
          <div className="path-grid">
            {STEPS.map((s, i) => (
              <Reveal key={s.n} className="path-step" delay={i * 80}>
                <span className="path-num">{s.n}</span>
                <span className="path-en">{s.en}</span>
                <h3>{s.title}</h3>
                <p>{s.desc}</p>
                <Link to={s.link} className="path-link">
                  {s.linkLabel} <ArrowUpRight size={15} />
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ---------------- CURRICULUM ---------------- */}
      <section className="section curriculum-section" id="curriculum">
        <div className="container">
          <div className="section-head-row">
            <SectionHead
              kicker="CURRICULUM"
              title="八大模块，一张完整地图"
              titleEn="From liquidity to validation"
              desc="建议按顺序学习；每个模块都可以独立查阅。点击章节卡片进入课程列表，或直接打开任意一课。"
            />
            <Link to="/learn" className="btn btn-outline desktop-only">
              查看完整课程 <ArrowRight size={16} />
            </Link>
          </div>
          <div className="chapter-grid">
            {chapters.map((c, i) => {
              const done = c.lessons.filter((l) => isCompleted(l.id)).length;
              const pct = Math.round((done / c.lessons.length) * 100);
              const mins = c.lessons.reduce((sum, l) => sum + l.minutes, 0);
              return (
                <Reveal key={c.id} delay={(i % 4) * 60}>
                  <Link to={`/learn#chapter-${c.id}`} className="chapter-card" style={{ '--accent': c.accent }}>
                    <div className="chapter-card-top">
                      <span className="chapter-icon">
                        <ChapterIcon name={c.icon} size={21} />
                      </span>
                      <span className="chapter-number">{c.number}</span>
                    </div>
                    <span className="chapter-en">{c.titleEn}</span>
                    <h3>{c.title}</h3>
                    <p className="chapter-tagline">{c.tagline}</p>
                    <ul className="chapter-preview">
                      {c.lessons.slice(0, 3).map((l) => (
                        <li key={l.id}>{l.title}</li>
                      ))}
                      {c.lessons.length > 3 && <li className="more">+ 还有 {c.lessons.length - 3} 节…</li>}
                    </ul>
                    <div className="chapter-card-foot">
                      <span>
                        {c.lessons.length} 节 · {mins} 分钟
                      </span>
                      <span className="chapter-go">
                        {done > 0 ? `已完成 ${done}/${c.lessons.length}` : '进入章节'} <ArrowRight size={14} />
                      </span>
                    </div>
                    <div className="chapter-progress" aria-hidden="true">
                      <span style={{ width: `${pct}%` }} />
                    </div>
                  </Link>
                </Reveal>
              );
            })}
          </div>
          <Link to="/learn" className="btn btn-outline mobile-only btn-block">
            查看完整课程 <ArrowRight size={16} />
          </Link>
        </div>
      </section>

      {/* ---------------- TOOLS ---------------- */}
      <section className="section tools-preview-section">
        <div className="container">
          <div className="tools-preview-grid">
            <Reveal className="tools-preview-copy">
              <span className="eyebrow">TRADING DESK</span>
              <h2 className="section-title">把概念，变成可操作的工具。</h2>
              <span className="section-title-en">Five tools, one desk</span>
              <p className="tools-preview-lead">
                知道“纽约 10:00 是银弹窗口”还不够——你需要知道<strong>现在</strong>是不是、下一个窗口还有多久、这笔交易该下多少仓位、连亏十笔会怎样。交易台把这些抽象问题变成即时反馈。
              </p>
              <div className="tool-list">
                {TOOLS.map((t) => {
                  const Icon = t.icon;
                  return (
                    <Link key={t.tab} to={`/tools?tab=${t.tab}`} className="tool-row">
                      <span className="tool-row-icon" style={{ background: `${t.tint}14`, color: t.tint }}>
                        <Icon size={19} strokeWidth={1.8} />
                      </span>
                      <span className="tool-row-text">
                        <strong>{t.name}</strong>
                        <em>{t.en}</em>
                        <span>{t.desc}</span>
                      </span>
                      <ArrowUpRight size={17} className="tool-row-arrow" />
                    </Link>
                  );
                })}
              </div>
            </Reveal>
            <Reveal className="tools-preview-clock" delay={100}>
              <KillzoneClock compact />
            </Reveal>
          </div>
        </div>
      </section>

      {/* ---------------- EVIDENCE TEASER ---------------- */}
      <section className="section evidence-teaser-section">
        <div className="container">
          <Reveal className="evidence-teaser">
            <div className="et-copy">
              <span className="et-kicker">
                <ShieldAlert size={16} /> EVIDENCE FIRST · 先验证，再相信
              </span>
              <h2>“ICT 到底有没有用？”</h2>
              <p>
                我们不会告诉你“照做就能赚”。相反，这个站点专门用一页把公开研究、固定规则回测与它们的局限摊开：把概念编成简单规则，并不自动产生正期望；但理解规则、成本、样本与风险，能让你比大多数学习者更接近真相。
              </p>
              <div className="et-actions">
                <Link to="/evidence" className="btn btn-gold">
                  <FileSearch size={17} /> 查看证据与来源
                </Link>
                <Link to="/learn/evidence" className="btn btn-ghost-light">
                  学习《ICT 的证据与争议》
                </Link>
              </div>
            </div>
            <div className="et-stats">
              <div className="et-stat">
                <strong>648</strong>
                <span>固定规则回测组合（日线，4 个美股指数 ETF）</span>
                <em>StatOasis, 2026</em>
              </div>
              <div className="et-stat">
                <strong>0.66–0.94</strong>
                <span>2022 / 伦敦 / Silver Bullet 固定规则的利润因子区间</span>
                <em>Quant for Free 复核, 2026</em>
              </div>
              <div className="et-stat">
                <strong>≈ 3/5</strong>
                <span>日线目标被触及时，呈现 PO3 形态的 NQ 交易日比例</span>
                <em>FundedEnigma, 290 个交易日</em>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ---------------- GLOSSARY TEASER ---------------- */}
      <section className="section glossary-teaser-section">
        <div className="container glossary-teaser">
          <Reveal className="gt-copy">
            <span className="eyebrow">BILINGUAL GLOSSARY</span>
            <h2 className="section-title">中文读懂，英文不忘。</h2>
            <span className="section-title-en">{glossaryCount}+ terms · A–Z · 可搜索</span>
            <p>
              ICT 的中文翻译并不统一：Balanced Price Range、Fair Value Gap、Judas Swing……同一个概念在不同社区可能有不同叫法。术语词典把英文原名、中文释义、缩写与易混概念放在一起，支持中英文混合搜索。
            </p>
            <div className="gt-actions">
              <Link to="/glossary" className="btn btn-dark">
                <Search size={16} /> 打开术语词典
              </Link>
              <Link to="/quiz" className="btn btn-outline">
                <BookOpenCheck size={16} /> 去自测中心
              </Link>
            </div>
          </Reveal>
          <Reveal className="gt-cloud" delay={100}>
            {GLOSSARY_PICKS.map((term, i) => (
              <Link key={term} to={`/glossary?q=${encodeURIComponent(term)}`} className={`gt-chip gt-chip-${(i % 6) + 1}`}>
                {term}
                <ArrowUpRight size={13} />
              </Link>
            ))}
          </Reveal>
        </div>
      </section>

      {/* ---------------- FINAL CTA ---------------- */}
      <section className="home-final-cta">
        <div className="container">
          <div className="final-cta-inner">
            <div>
              <span className="eyebrow light">START HERE</span>
              <h2>今天，先弄懂一个概念。</h2>
              <p>不用一次学完 40 节课。打开第一课，15 分钟后你会对“流动性”有一个完全不同的理解。</p>
            </div>
            <div className="final-cta-actions">
              <Link to="/learn/what-is-ict" className="btn btn-gold btn-lg">
                开始第 1 课 <ArrowRight size={18} />
              </Link>
              <Link to="/learn" className="btn btn-ghost-light btn-lg">
                浏览全部 {totalLessons} 课
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
