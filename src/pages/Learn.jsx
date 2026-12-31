import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Circle, Clock3, Play, Search, X } from 'lucide-react';
import { ChapterIcon, LevelBadge, ProgressRing, Reveal } from '../components/ui.jsx';
import { allLessons, chapters, levels, totalLessons, totalMinutes } from '../data/course/index.js';
import { useProgress } from '../lib/progress.jsx';

export default function Learn() {
  const { completedCount, isCompleted } = useProgress();
  const [level, setLevel] = useState('全部');
  const [query, setQuery] = useState('');
  const location = useLocation();

  useEffect(() => {
    if (!location.hash) return undefined;
    const id = location.hash.replace('#', '');
    const timer = window.setTimeout(() => {
      const el = document.getElementById(id);
      if (el) el.scrollIntoView({ behavior: 'auto', block: 'start' });
    }, 80);
    return () => window.clearTimeout(timer);
  }, [location.hash]);

  const nextLesson = allLessons.find((l) => !isCompleted(l.id)) || allLessons[0];
  const pct = totalLessons ? Math.round((completedCount / totalLessons) * 100) : 0;

  const q = query.trim().toLowerCase();
  const filtered = useMemo(() => {
    return chapters
      .map((c) => ({
        ...c,
        lessons: c.lessons.filter((l) => {
          if (level !== '全部' && l.level !== level) return false;
          if (!q) return true;
          return (
            l.title.toLowerCase().includes(q) ||
            l.titleEn.toLowerCase().includes(q) ||
            l.summary.toLowerCase().includes(q) ||
            c.title.toLowerCase().includes(q)
          );
        }),
      }))
      .filter((c) => c.lessons.length > 0);
  }, [level, q]);

  const totalFiltered = filtered.reduce((sum, c) => sum + c.lessons.length, 0);

  return (
    <div className="page learn-page">
      <section className="page-hero learn-hero">
        <div className="container">
          <div className="breadcrumb">
            <Link to="/">首页</Link>
            <span>/</span>
            <span>课程体系</span>
          </div>
          <div className="learn-hero-grid">
            <div>
              <span className="eyebrow light">CURRICULUM · 课程体系</span>
              <h1>
                从“流动性在哪里”，
                <br />
                学到“这套规则能否被验证”。
              </h1>
              <p className="page-hero-lead">
                {chapters.length} 个模块、{totalLessons} 节精讲，按“基础 → 流动性 → 结构 → 阵列 → 时间 → 模型 → 风控 → 验证”的顺序组织。每一课都有学习目标、原创图解、要点总结、常见误区、练习题与小测。
              </p>
              <div className="learn-hero-meta">
                <span>
                  <Clock3 size={15} /> 约 {(totalMinutes / 60).toFixed(1)} 小时
                </span>
                <span>中英双语术语</span>
                <span>可随时暂停 · 进度保存在本机</span>
              </div>
            </div>
            <div className="learn-progress-card">
              <div className="lpc-top">
                <ProgressRing value={pct} size={78} stroke={7} color="#e6b455" track="rgba(255,255,255,0.14)" />
                <div>
                  <span>你的学习进度</span>
                  <strong>
                    {completedCount} <em>/ {totalLessons} 节</em>
                  </strong>
                  <small>进度仅保存在当前浏览器</small>
                </div>
              </div>
              <div className="lpc-next">
                <span>{completedCount > 0 ? '继续学习' : '建议从这里开始'}</span>
                <strong>{nextLesson.title}</strong>
                <small>
                  第 {nextLesson.chapterNumber} 章 · {nextLesson.titleEn}
                </small>
              </div>
              <Link to={`/learn/${nextLesson.id}`} className="btn btn-gold btn-block">
                <Play size={16} /> {completedCount > 0 ? '继续下一课' : '开始第 1 课'}
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="section learn-list-section">
        <div className="container">
          <div className="learn-toolbar">
            <div className="level-tabs" role="tablist" aria-label="按难度筛选">
              {['全部', ...levels].map((lv) => (
                <button
                  key={lv}
                  type="button"
                  role="tab"
                  aria-selected={level === lv}
                  className={`level-tab ${level === lv ? 'active' : ''}`}
                  onClick={() => setLevel(lv)}
                >
                  {lv}
                </button>
              ))}
            </div>
            <div className="search-box">
              <Search size={17} />
              <input
                type="search"
                placeholder="搜索课程标题、英文名或摘要…"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                aria-label="搜索课程"
              />
              {query && (
                <button type="button" className="search-clear" onClick={() => setQuery('')} aria-label="清空搜索">
                  <X size={15} />
                </button>
              )}
            </div>
          </div>

          {(q || level !== '全部') && (
            <p className="filter-result">
              找到 <strong>{totalFiltered}</strong> 节符合条件的课程
              {(q || level !== '全部') && (
                <button
                  type="button"
                  className="text-btn"
                  onClick={() => {
                    setQuery('');
                    setLevel('全部');
                  }}
                >
                  清除筛选
                </button>
              )}
            </p>
          )}

          {filtered.length === 0 && (
            <div className="empty-state">
              <Search size={28} />
              <h3>没有找到匹配的课程</h3>
              <p>试试更短的关键词，例如 “FVG”、“MSS”、“Silver Bullet” 或 “风险”。</p>
            </div>
          )}

          <div className="learn-chapters">
            {filtered.map((c) => {
              const done = c.lessons.filter((l) => isCompleted(l.id)).length;
              const cpct = Math.round((done / c.lessons.length) * 100);
              return (
                <section key={c.id} id={`chapter-${c.id}`} className="learn-chapter" style={{ '--accent': c.accent }}>
                  <div className="learn-chapter-head">
                    <div className="lch-left">
                      <span className="lch-icon">
                        <ChapterIcon name={c.icon} size={24} />
                      </span>
                      <div>
                        <span className="lch-num">
                          CHAPTER {c.number} · {c.titleEn}
                        </span>
                        <h2>{c.title}</h2>
                        <p>{c.description}</p>
                      </div>
                    </div>
                    <div className="lch-right">
                      <div className="lch-progress-text">
                        <strong>{done}</strong> / {c.lessons.length} 节完成
                        <span>共 {c.lessons.reduce((s, l) => s + l.minutes, 0)} 分钟</span>
                      </div>
                      <div className="lch-bar">
                        <span style={{ width: `${cpct}%` }} />
                      </div>
                    </div>
                  </div>

                  <div className="lesson-list">
                    {c.lessons.map((l) => {
                      const doneLesson = isCompleted(l.id);
                      const globalIndex = allLessons.findIndex((x) => x.id === l.id) + 1;
                      return (
                        <Link key={l.id} to={`/learn/${l.id}`} className={`lesson-row ${doneLesson ? 'is-done' : ''}`}>
                          <span className="lesson-check">{doneLesson ? <CheckCircle2 size={21} /> : <Circle size={21} />}</span>
                          <span className="lesson-index">{String(globalIndex).padStart(2, '0')}</span>
                          <span className="lesson-row-main">
                            <span className="lesson-row-title">
                              <strong>{l.title}</strong>
                              <em>{l.titleEn}</em>
                            </span>
                            <span className="lesson-row-summary">{l.summary}</span>
                            <span className="lesson-row-meta">
                              <LevelBadge level={l.level} />
                              <span>
                                <Clock3 size={13} /> {l.minutes} 分钟
                              </span>
                              <span>{l.quiz?.length || 0} 道小测</span>
                            </span>
                          </span>
                          <span className="lesson-row-arrow">
                            <ArrowRight size={18} />
                          </span>
                        </Link>
                      );
                    })}
                  </div>
                </section>
              );
            })}
          </div>

          {filtered.length > 0 && (
            <Reveal className="learn-footnote">
              <div>
                <strong>不知道先学哪一章？</strong>
                <p>
                  完全新手：按 01 → 08 顺序学习；已有基础：直接跳到第 06 章选一个模型，再回到第 05 章补时间窗口与第 07 章补风控。每节课末尾都可以标记完成，进度会保存在本机浏览器。
                </p>
              </div>
              <Link to="/quiz" className="btn btn-outline">
                去自测中心检验 <ArrowRight size={16} />
              </Link>
            </Reveal>
          )}
        </div>
      </section>
    </div>
  );
}
