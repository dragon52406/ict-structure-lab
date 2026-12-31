import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  CheckCircle2,
  ExternalLink,
  FlaskConical,
  Scale,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import { Reveal } from '../components/ui.jsx';
import { sourceCount, sourceGroups, sourcesVerifiedAt } from '../data/sources.js';

const FINDINGS = [
  {
    id: 'statoasis',
    stat: '648',
    statLabel: '组固定规则回测',
    source: 'StatOasis',
    date: '2026-09-03 发布 · 2026-12-25 更新',
    title: '把 OB、FVG、流动性扫荡、OTE 写成规则，放到美股指数日线上',
    method:
      '在 SPY（1993 起）、QQQ（1999 起）、DIA（1998 起）、IWM（2000 起）的日线数据上，用固定规则测试四类 ICT 入场；再加上三种简单入场、多种持有期、四个市场，共 648 个回测组合。次日开盘成交，每笔固定 35,000 美元，不复利，不计成本。',
    finding:
      '在 SPY 上，四种 ICT 入场在信号后 5 天与 10 天都没有显著超额收益；表现最好的订单块在 5 天内平均多出 +0.121%（736 个信号，t = 1.22，低于常用的 2 这一门槛）。按每笔固定 35,000 美元计算，没有组合跑赢买入持有。',
    caveat:
      '测试使用的是日线，而不是 ICT 常用的 1–15 分钟周期；固定规则无法复制交易者对位置、时段与结构的主观判断；也未计交易成本。它检验的是“几种简单编码的日线规则”，不是“所有 ICT 交易者”。',
    url: 'https://statoasis.com/overfit/research/ict-backtest-what-survives',
    tone: 'negative',
  },
  {
    id: 'quant4free',
    stat: '0.66–0.94',
    statLabel: '默认规则下的利润因子区间',
    source: 'Quant for Free（复核 Moon The Train 的公开测试）',
    date: '2026-11-28',
    title: '2022 模型、伦敦版本与 Silver Bullet 在 ES/NQ 1 分钟数据上的固定规则测试',
    method:
      '据该页对原始测试的转述：把 2022 模型、伦敦版本与 Silver Bullet（两个版本）写成固定规则，在 ES 与 NQ 指数 CFD 的 1 分钟数据（Dukascopy，2014-03 至 2026-08）上运行。以 2R 为目标，每日 16:00 前平仓。',
    finding:
      '默认规则下，六个测试的利润因子为 0.66–0.94，均未盈利。即使把交易成本设为 0，六组里仍有五组低于盈亏平衡（该页引用的利润因子为 0.82–1.16）；以 2R 为目标的版本胜率在 26%–41% 之间，低于 33.3% 的盈亏平衡线。',
    caveat:
      '这是对“某一种规则编码”的复核，而不是对所有 ICT 交易方式的判决。规则如何定义扫荡、MSS、FVG 入场与止损，会极大影响结果；测试也不包含交易者的自主过滤与仓位管理。',
    url: 'https://quant4free.com/analysis/ict-strategy-backtest',
    tone: 'negative',
  },
  {
    id: 'po3',
    stat: '≈ 3/5',
    statLabel: '目标达成日中出现 PO3 形态的比例',
    source: 'FundedEnigma',
    date: '2026-10-31 核对',
    title: '三的力量（PO3）形态与日内目标达成的关系：290 个 NQ 交易日',
    method:
      '选取 2024-06 至 2026-09 间 290 个 NQ 交易日，要求午夜时存在“清晰的日线偏向”且目标仍未触及。统计日线目标是否被触及与当日是否呈现 PO3 形态（反向极值出现在上午 10 点前、且位于午夜开盘价另一侧）之间的关系。',
    finding:
      '在目标最终被触及的交易日中，约五分之三呈现 PO3 形态；在未触及的交易日中，约十分之三也呈现类似形态。当亚洲区间的第一波运行与日线偏向相反时，最终触及目标的比例只有约三分之一；若该反向运行仍守住前一日 50%，触及比例约为三分之二（但该子样本仅 33 天），穿过 50% 时则低于三分之一。',
    caveat:
      '样本有限、非同行评审，“清晰日线偏向”依赖主观判断；更重要的是，它展示的是相关性而非因果，也不能告诉你在实时中如何区分“操纵”与“偏向错误”。它支持把反向运行视为待验证假设，而不是自动加仓的理由。',
    url: 'https://www.fundedenigma.com/education/ict-concepts-decoded/power-of-three',
    tone: 'mixed',
  },
  {
    id: 'buildalpha',
    stat: '可测试 ≠ 已验证',
    statLabel: '方法学提醒',
    source: 'Build Alpha · Kagels Trading',
    date: '2026-07-27 · 2026-11-07',
    title: '概念可以写成规则，但模糊参数与叙事会悄悄替你做决定',
    method:
      'Build Alpha 从量化实现角度拆解 FVG、流动性扫荡与 BOS 的可测试定义；Kagels Trading 则逐项检视 ICT 的证据，包括 FVG 回补、Killzone 与 Silver Bullet，并把可观察的价格行为与不可验证的“算法/机构意图”叙事分开。',
    finding:
      '两者都指出：FVG 多大才算有效、影线还是收盘算穿越、何时入场、止损放哪里——这些未言明的选择会显著改变回测结果，也容易引入事后偏差。Kagels 还指出，FVG 被回补很常见，但同等幅度的反向移动在其他日子也同样常见，因此“经常回补”本身不是方向性优势。',
    caveat:
      '这些是方法学与批判性讨论，不是单一的决定性实验。它们的价值在于给你一张“检查清单”：在相信任何回测或模型之前，先问规则是否足够明确、参数是否被过拟合、成本与样本外数据是否被认真对待。',
    url: 'https://www.buildalpha.com/backtest-ict-and-smc/',
    tone: 'neutral',
  },
];

const PRINCIPLES = [
  {
    n: '01',
    title: '先写规则，再看数据',
    text: '规则必须能在不知道未来 K 线的情况下执行。把扫荡、MSS、FVG、入场、止损、目标与时间止损全部写成明确参数。',
  },
  {
    n: '02',
    title: '成本必须计入',
    text: '点差、佣金与滑点是真实存在的。尤其是 1 分钟级别的 Silver Bullet，零成本回测几乎没有参考价值。',
  },
  {
    n: '03',
    title: '留出样本外数据',
    text: '用一部分数据观察与设定规则，把另一部分完全不碰、只用于最终验证。样本外明显失效，通常意味着过拟合。',
  },
  {
    n: '04',
    title: '先模拟，再极小仓位',
    text: '回测与模拟为正，只代表“值得前向测试”。用亏得起的极小资金检验执行与情绪，不要因为回测好看就放大仓位。',
  },
  {
    n: '05',
    title: '拒绝“稳赚”叙事',
    text: '任何人声称能保证收益、卖“内部信号”，都应默认怀疑。ICT 原始教学免费公开，盈利从来没有保证。',
  },
];

function toneIcon(tone) {
  if (tone === 'negative') return <XCircle size={18} />;
  if (tone === 'mixed') return <Scale size={18} />;
  return <FlaskConical size={18} />;
}

export default function Evidence() {
  return (
    <div className="page evidence-page">
      <section className="page-hero evidence-hero">
        <div className="container">
          <div className="breadcrumb">
            <Link to="/">首页</Link>
            <span>/</span>
            <span>证据与来源</span>
          </div>
          <div className="evidence-hero-grid">
            <div>
              <span className="eyebrow light">EVIDENCE & SOURCES · 证据与来源</span>
              <h1>
                先验证，
                <br />
                再相信。
              </h1>
              <p className="page-hero-lead">
                学 ICT 不需要盲目相信，也不需要全盘否定。这一页把公开研究、固定规则回测、方法论批判与原始教学资源放在一起，让你看清哪些是可观察的事实、哪些是待检验的假设、哪些只是无法验证的叙事。
              </p>
              <div className="evidence-hero-actions">
                <button type="button" className="btn btn-gold" onClick={() => document.getElementById('findings')?.scrollIntoView({ behavior: 'smooth' })}>
                  <FlaskConical size={17} /> 查看四项发现
                </button>
                <button type="button" className="btn btn-ghost-light" onClick={() => document.getElementById('sources')?.scrollIntoView({ behavior: 'smooth' })}>
                  <BookOpen size={17} /> 参考资料（{sourceCount}）
                </button>
              </div>
            </div>
            <div className="evidence-layers">
              <span className="el-title">三层拆解：先问“这句话属于哪一层？”</span>
              <div className="el-row">
                <span className="el-num">01</span>
                <div>
                  <strong>可观察的几何事实</strong>
                  <em>Observable geometry</em>
                  <p>FVG 是三根 K 线影线不重叠；BOS 是收盘突破前高；扫荡是刺破后收回。</p>
                </div>
                <span className="el-tag ok">可直接验证</span>
              </div>
              <div className="el-row">
                <span className="el-num">02</span>
                <div>
                  <strong>统计假设</strong>
                  <em>Testable hypothesis</em>
                  <p>“扫荡 + MSS + FVG 回踩后更可能到达对侧流动性”“Killzone 过滤能提高期望值”。</p>
                </div>
                <span className="el-tag test">需要回测</span>
              </div>
              <div className="el-row">
                <span className="el-num">03</span>
                <div>
                  <strong>不可验证的叙事</strong>
                  <em>Unfalsifiable narrative</em>
                  <p>“价格由一个算法精确交付”“机构故意猎杀散户止损以完成建仓”。</p>
                </div>
                <span className="el-tag myth">当作隐喻</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section findings-section" id="findings">
        <div className="container">
          <div className="section-head">
            <span className="eyebrow">WHAT THE DATA SAYS</span>
            <h2 className="section-title">四项公开发现，以及它们不能说明什么</h2>
            <span className="section-title-en">Read the method, the result, and the limits together</span>
            <p className="section-desc">
              下面每张卡片都分为“方法 / 发现 / 局限”三部分。请特别阅读“局限”：脱离方法、样本与规则编码的结论，很容易被过度解读。
            </p>
          </div>

          <div className="finding-list">
            {FINDINGS.map((f, i) => (
              <Reveal className="finding-card" key={f.id} delay={i * 60}>
                <div className="finding-side">
                  <span className="finding-index">0{i + 1}</span>
                  <div className="finding-stat">{f.stat}</div>
                  <span className="finding-stat-label">{f.statLabel}</span>
                  <div className="finding-source">
                    <span className={`finding-tone ${f.tone}`}>{toneIcon(f.tone)}</span>
                    <div>
                      <strong>{f.source}</strong>
                      <em>{f.date}</em>
                    </div>
                  </div>
                  <a href={f.url} target="_blank" rel="noreferrer" className="finding-link">
                    阅读原文 <ArrowUpRight size={14} />
                  </a>
                </div>
                <div className="finding-main">
                  <h3>{f.title}</h3>
                  <div className="finding-block">
                    <span className="fb-label">方法 · METHOD</span>
                    <p>{f.method}</p>
                  </div>
                  <div className="finding-block fb-result">
                    <span className="fb-label">发现 · FINDING</span>
                    <p>{f.finding}</p>
                  </div>
                  <div className="finding-block fb-caveat">
                    <span className="fb-label">
                      <AlertTriangle size={13} /> 局限 · CAVEAT
                    </span>
                    <p>{f.caveat}</p>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="section balance-section">
        <div className="container">
          <div className="balance-grid">
            <Reveal className="balance-card balance-yes">
              <span className="eyebrow">
                <CheckCircle2 size={15} /> 这些证据能说明
              </span>
              <h2>它们能说明什么</h2>
              <ul>
                <li>把 ICT 概念简单编码成固定规则，并不自动产生正期望。</li>
                <li>模型的表现高度依赖规则定义、市场、周期、成本与样本期。</li>
                <li>FVG 回补、PO3 形态等现象可能真实存在，但与“可交易的优势”是两回事。</li>
                <li>“算法/机构猎杀”的叙事无法从 OHLC 数据直接验证，不应作为交易的唯一理由。</li>
              </ul>
            </Reveal>
            <Reveal className="balance-card balance-no" delay={80}>
              <span className="eyebrow">
                <XCircle size={15} /> 这些证据不能说明
              </span>
              <h2>它们不能说明什么</h2>
              <ul>
                <li>“所有 ICT 交易者都亏损”或“所有模型都无效”。</li>
                <li>加入交易者的位置判断、时段过滤与风险管理后，结果仍然一样。</li>
                <li>某种规则在未来一定有效或一定无效——样本外与未来永远存在不确定性。</li>
                <li>因为一次回测失败，就可以跳过风险控制或用报复性交易“证明”自己。</li>
              </ul>
            </Reveal>
          </div>
        </div>
      </section>

      <section className="section principles-section">
        <div className="container">
          <div className="section-head">
            <span className="eyebrow">YOUR OWN VALIDATION</span>
            <h2 className="section-title">如何建立你自己的结论</h2>
            <span className="section-title-en">Five rules for testing any ICT claim</span>
          </div>
          <div className="principles-grid">
            {PRINCIPLES.map((p, i) => (
              <Reveal key={p.n} className="principle-card" delay={i * 60}>
                <span className="principle-num">{p.n}</span>
                <h3>{p.title}</h3>
                <p>{p.text}</p>
              </Reveal>
            ))}
          </div>
          <div className="principles-cta">
            <div>
              <ShieldCheck size={20} />
              <p>
                <strong>下一步：</strong>用 30 天把知识变成流程。先建立语言，再只练一个模型，用逐根回放记录 50–100 笔，最后再决定是否小仓前向测试。
              </p>
            </div>
            <Link to="/learn/30-day-plan" className="btn btn-dark">
              查看 30 天进阶计划 <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </section>

      <section className="section sources-section" id="sources">
        <div className="container">
          <div className="section-head">
            <span className="eyebrow">SOURCES & FURTHER READING</span>
            <h2 className="section-title">参考资料与延伸阅读</h2>
            <span className="section-title-en">{sourceCount} sources · verified {sourcesVerifiedAt}</span>
            <p className="section-desc">
              按“原始教学 / 学习笔记 / 验证与批判”分为三组。所有链接均为外部网站，将在新标签页打开；资料核对日期为 {sourcesVerifiedAt}，网站内容可能随时间更新。
            </p>
          </div>

          {sourceGroups.map((group) => (
            <div className="source-group" key={group.id} style={{ '--group-color': group.color }}>
              <div className="source-group-head">
                <div>
                  <h3>{group.title}</h3>
                  <em>{group.titleEn}</em>
                  <p>{group.description}</p>
                </div>
                <span className="source-group-count">{group.items.length} 个来源</span>
              </div>
              <div className="source-grid">
                {group.items.map((s) => (
                  <a key={s.url} href={s.url} target="_blank" rel="noreferrer" className="source-card">
                    <div className="source-card-top">
                      <span className="source-tag">{s.tag}</span>
                      <ExternalLink size={15} />
                    </div>
                    <h4>{s.name}</h4>
                    <p>{s.desc}</p>
                    <span className="source-url">{s.url.replace(/^https?:\/\//, '').replace(/\/$/, '')}</span>
                  </a>
                ))}
              </div>
            </div>
          ))}

          <div className="sources-note">
            <AlertTriangle size={18} />
            <p>
              <strong>独立性与免责声明：</strong>本站是独立学习项目，与 Michael J. Huddleston、The Inner Circle Trader 及上述任何网站均无隶属、合作或背书关系。引用与链接仅为学习研究之用；对第三方内容（包括回测数字与观点）的准确性、完整性与时效性，请以原文为准。本站不提供投资建议、交易信号或收益承诺。
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
