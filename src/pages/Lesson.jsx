import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronDown,
  Circle,
  Clock3,
  FlaskConical,
  Lightbulb,
  ListChecks,
  Sparkles,
  Target,
} from 'lucide-react';
import LessonDiagram from '../components/LessonDiagram.jsx';
import { ChapterIcon, LevelBadge, ProgressRing, RichText } from '../components/ui.jsx';
import { chapters, getAdjacentLessons, getLesson, totalLessons } from '../data/course/index.js';
import { useProgress } from '../lib/progress.jsx';

const CALLOUT_META = {
  tip: { icon: Lightbulb, label: '提示 · TIP' },
  insight: { icon: Sparkles, label: '洞察 · INSIGHT' },
  warning: { icon: AlertTriangle, label: '注意 · WARNING' },
  evidence: { icon: FlaskConical, label: '证据 · EVIDENCE' },
  definition: { icon: BookOpen, label: '定义 · DEFINITION' },
};

function ReadingBar() {
  const [pct, setPct] = useState(0);
  useEffect(() => {
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setPct(max > 0 ? Math.min(100, Math.max(0, (window.scrollY / max) * 100)) : 0);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);
  return (
    <div className="reading-bar" aria-hidden="true">
      <span style={{ width: `${pct}%` }} />
    </div>
  );
}

function Sidebar({ lesson, openChapters, toggleChapter, mobile = false }) {
  const { completedSet, completedCount } = useProgress();
  return (
    <div className={`lesson-sidebar-inner ${mobile ? 'is-mobile' : ''}`}>
      {!mobile && (
        <div className="sidebar-progress">
          <ProgressRing value={(completedCount / totalLessons) * 100} size={50} stroke={5} />
          <div>
            <strong>课程进度</strong>
            <span>
              已完成 {completedCount} / {totalLessons} 节
            </span>
          </div>
        </div>
      )}
      <div className="sidebar-chapters">
        {chapters.map((c) => {
          const open = openChapters.has(c.id);
          const doneInChapter = c.lessons.filter((l) => completedSet.has(l.id)).length;
          return (
            <div key={c.id} className={`sidebar-chapter ${open ? 'open' : ''} ${c.id === lesson.chapterId ? 'current' : ''}`}>
              <button type="button" className="sidebar-chapter-head" onClick={() => toggleChapter(c.id)} aria-expanded={open}>
                <span className="sc-num" style={{ color: c.accent }}>
                  {c.number}
                </span>
                <span className="sc-title">
                  <strong>{c.title}</strong>
                  <em>
                    {c.titleEn} · {doneInChapter}/{c.lessons.length}
                  </em>
                </span>
                <ChevronDown size={16} className="sc-chevron" />
              </button>
              {open && (
                <ul className="sidebar-lessons">
                  {c.lessons.map((l, idx) => {
                    const active = l.id === lesson.id;
                    const done = completedSet.has(l.id);
                    return (
                      <li key={l.id}>
                        <Link to={`/learn/${l.id}`} className={`sidebar-lesson ${active ? 'active' : ''} ${done ? 'done' : ''}`}>
                          <span className="sl-check">{done ? <CheckCircle2 size={15} /> : <Circle size={15} />}</span>
                          <span className="sl-index">{String(idx + 1).padStart(2, '0')}</span>
                          <span className="sl-title">{l.title}</span>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          );
        })}
      </div>
      <Link to="/learn" className="sidebar-all-link">
        <ArrowLeft size={14} /> 返回课程体系
      </Link>
    </div>
  );
}

function SectionBlock({ section }) {
  switch (section.type) {
    case 'lead':
      return (
        <p className="sec-lead">
          <RichText text={section.text} />
        </p>
      );
    case 'text':
      return (
        <section className="content-block">
          {section.heading && <h2>{section.heading}</h2>}
          {section.body.map((p, i) => (
            <p key={i}>
              <RichText text={p} />
            </p>
          ))}
        </section>
      );
    case 'list': {
      const isOrdered = section.style === 'number';
      const ListTag = isOrdered ? 'ol' : 'ul';
      return (
        <section className="content-block">
          {section.heading && <h2>{section.heading}</h2>}
          <ListTag className={`content-list ${section.style === 'check' ? 'check-list' : ''} ${isOrdered ? 'number-list' : ''}`}>
            {section.items.map((item, i) => (
              <li key={i}>
                {section.style === 'check' && (
                  <span className="li-check">
                    <Check size={13} strokeWidth={3} />
                  </span>
                )}
                {isOrdered && <span className="li-num">{String(i + 1).padStart(2, '0')}</span>}
                {section.style === 'dot' && <span className="li-dot" />}
                <span>
                  <RichText text={item} />
                </span>
              </li>
            ))}
          </ListTag>
        </section>
      );
    }
    case 'steps':
      return (
        <section className="content-block">
          {section.heading && <h2>{section.heading}</h2>}
          <div className="steps-list">
            {section.items.map((item, i) => (
              <div className="step-item" key={i}>
                <div className="step-num">{String(i + 1).padStart(2, '0')}</div>
                <div className="step-body">
                  <h3>{item.title}</h3>
                  <p>
                    <RichText text={item.body} />
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>
      );
    case 'callout': {
      const meta = CALLOUT_META[section.variant] || CALLOUT_META.insight;
      const Icon = meta.icon;
      return (
        <aside className={`callout callout-${section.variant}`}>
          <div className="callout-icon">
            <Icon size={18} strokeWidth={1.9} />
          </div>
          <div>
            <span className="callout-label">{meta.label}</span>
            <h3>{section.title}</h3>
            <p>
              <RichText text={section.body} />
            </p>
          </div>
        </aside>
      );
    }
    case 'table':
      return (
        <section className="content-block">
          {section.heading && <h2>{section.heading}</h2>}
          <div className="table-wrap">
            <table className="content-table">
              <thead>
                <tr>
                  {section.headers.map((h, i) => (
                    <th key={i}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {section.rows.map((row, ri) => (
                  <tr key={ri}>
                    {row.map((cell, ci) => (
                      <td key={ci}>{ci === 0 ? <strong>{cell}</strong> : cell}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {section.caption && <p className="table-caption">{section.caption}</p>}
        </section>
      );
    case 'formula':
      return (
        <div className="formula-card">
          <span className="formula-kicker">公式 · FORMULA</span>
          <h3>{section.title}</h3>
          <div className="formula-expr">{section.expr}</div>
          {section.note && (
            <p>
              <RichText text={section.note} />
            </p>
          )}
        </div>
      );
    case 'diagram':
      return <LessonDiagram id={section.id} />;
    default:
      return null;
  }
}

function LessonQuiz({ quiz }) {
  const [selected, setSelected] = useState({});
  const [submitted, setSubmitted] = useState({});
  const allSubmitted = quiz.every((_, i) => submitted[i]);
  const correctCount = quiz.filter((q, i) => submitted[i] && selected[i] === q.answer).length;

  const submit = (i) => {
    if (selected[i] === undefined) return;
    setSubmitted((prev) => ({ ...prev, [i]: true }));
  };
  const retry = () => {
    setSelected({});
    setSubmitted({});
  };

  return (
    <section className="lesson-quiz" id="lesson-quiz">
      <div className="lq-head">
        <span className="eyebrow">QUICK CHECK · 本课小测</span>
        <h2>检验一下，而不是假装看懂。</h2>
        <p>选好答案后点击“确认答案”，会立即看到解析。答错没关系，回到对应段落再读一遍。</p>
      </div>
      <div className="lq-list">
        {quiz.map((q, qi) => {
          const isSubmitted = !!submitted[qi];
          const picked = selected[qi];
          return (
            <div className="lq-item" key={qi}>
              <div className="lq-question">
                <span className="lq-qnum">Q{qi + 1}</span>
                <h3>{q.question}</h3>
              </div>
              <div className="lq-options">
                {q.options.map((opt, oi) => {
                  const isPicked = picked === oi;
                  const isCorrect = q.answer === oi;
                  let cls = '';
                  if (isSubmitted) {
                    if (isCorrect) cls = 'correct';
                    else if (isPicked) cls = 'wrong';
                    else cls = 'muted';
                  } else if (isPicked) {
                    cls = 'picked';
                  }
                  return (
                    <button
                      key={oi}
                      type="button"
                      className={`lq-option ${cls}`}
                      disabled={isSubmitted}
                      onClick={() => setSelected((prev) => ({ ...prev, [qi]: oi }))}
                    >
                      <span className="lq-letter">{String.fromCharCode(65 + oi)}</span>
                      <span>{opt}</span>
                      {isSubmitted && isCorrect && <Check size={17} className="lq-mark" />}
                    </button>
                  );
                })}
              </div>
              {!isSubmitted ? (
                <button type="button" className="btn btn-dark btn-sm lq-submit" disabled={picked === undefined} onClick={() => submit(qi)}>
                  确认答案
                </button>
              ) : (
                <div className={`lq-explain ${picked === q.answer ? 'ok' : 'bad'}`}>
                  <strong>{picked === q.answer ? '回答正确' : '再想想'}</strong>
                  <p>{q.explanation}</p>
                </div>
              )}
            </div>
          );
        })}
      </div>
      {allSubmitted && (
        <div className="lq-result">
          <div>
            <strong>
              本课小测：{correctCount} / {quiz.length} 正确
            </strong>
            <span>{correctCount === quiz.length ? '概念掌握得不错，可以继续下一课。' : '建议回到解析对应的段落再读一遍，然后重做。'}</span>
          </div>
          <button type="button" className="btn btn-outline btn-sm" onClick={retry}>
            重做小测
          </button>
        </div>
      )}
    </section>
  );
}

export default function Lesson() {
  const { lessonId } = useParams();
  const lesson = getLesson(lessonId);
  const { isCompleted, markLesson, completedSet } = useProgress();
  const [openChapters, setOpenChapters] = useState(() => new Set(lesson ? [lesson.chapterId] : []));
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    if (lesson) {
      setOpenChapters((prev) => {
        const next = new Set(prev);
        next.add(lesson.chapterId);
        return next;
      });
      setMobileOpen(false);
    }
  }, [lessonId]); // eslint-disable-line react-hooks/exhaustive-deps

  const adjacent = useMemo(() => getAdjacentLessons(lessonId), [lessonId]);

  if (!lesson) {
    return (
      <div className="page not-found-page">
        <div className="container narrow">
          <span className="eyebrow">404 · LESSON NOT FOUND</span>
          <h1>没有找到这一课</h1>
          <p>它可能已经改名，或者链接有误。回到课程体系重新选择吧。</p>
          <Link to="/learn" className="btn btn-dark">
            <ArrowLeft size={16} /> 返回课程体系
          </Link>
        </div>
      </div>
    );
  }

  const done = isCompleted(lesson.id);
  const chapter = lesson.chapter;
  const chapterDone = chapter.lessons.filter((l) => completedSet.has(l.id)).length;

  const toggleChapter = (id) =>
    setOpenChapters((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  return (
    <div className="page lesson-page" style={{ '--accent': chapter.accent }}>
      <ReadingBar />

      {/* mobile course menu */}
      <div className="mobile-course-nav">
        <div className="container">
          <button type="button" className="mcn-toggle" onClick={() => setMobileOpen((v) => !v)} aria-expanded={mobileOpen}>
            <span>
              <ChapterIcon name={chapter.icon} size={17} />
              第 {chapter.number} 章 · {chapter.title}
            </span>
            <span className="mcn-right">
              {chapterDone}/{chapter.lessons.length} 已完成 <ChevronDown size={16} className={mobileOpen ? 'rot' : ''} />
            </span>
          </button>
          {mobileOpen && (
            <div className="mcn-panel">
              <Sidebar lesson={lesson} openChapters={openChapters} toggleChapter={toggleChapter} mobile />
            </div>
          )}
        </div>
      </div>

      <div className="container lesson-layout">
        <aside className="lesson-sidebar">
          <Sidebar lesson={lesson} openChapters={openChapters} toggleChapter={toggleChapter} />
        </aside>

        <article className="lesson-article" id="lesson-article">
          <div className="lesson-crumb">
            <Link to="/">首页</Link>
            <span>/</span>
            <Link to="/learn">课程体系</Link>
            <span>/</span>
            <Link to={`/learn#chapter-${chapter.id}`}>
              第 {chapter.number} 章 · {chapter.title}
            </Link>
          </div>

          <header className="lesson-head">
            <div className="lesson-head-meta">
              <span className="lesson-chapter-pill">
                <ChapterIcon name={chapter.icon} size={15} />
                第 {chapter.number} 章 · {chapter.titleEn}
              </span>
              <LevelBadge level={lesson.level} />
              <span className="lesson-meta-item">
                <Clock3 size={14} /> {lesson.minutes} 分钟
              </span>
              <span className="lesson-meta-item">
                第 {lesson.index + 1} / {chapter.lessons.length} 课
              </span>
            </div>
            <span className="lesson-title-en">{lesson.titleEn}</span>
            <h1>{lesson.title}</h1>
            <p className="lesson-summary">{lesson.summary}</p>

            <div className="lesson-objectives">
              <span className="lo-label">
                <Target size={15} /> 本课目标 · OBJECTIVES
              </span>
              <ul>
                {lesson.objectives.map((o, i) => (
                  <li key={i}>
                    <Check size={14} strokeWidth={3} />
                    <span>{o}</span>
                  </li>
                ))}
              </ul>
            </div>
          </header>

          <div className="lesson-body">
            {lesson.sections.map((section, i) => (
              <SectionBlock key={i} section={section} />
            ))}
          </div>

          <section className="lesson-takeaways">
            <div className="lt-card lt-takeaways">
              <span className="lt-kicker">
                <ListChecks size={16} /> KEY TAKEAWAYS · 本课要点
              </span>
              <ul>
                {lesson.takeaways.map((t, i) => (
                  <li key={i}>
                    <CheckCircle2 size={17} />
                    <span>
                      <RichText text={t} />
                    </span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="lt-card lt-pitfalls">
              <span className="lt-kicker">
                <AlertTriangle size={16} /> COMMON PITFALLS · 常见误区
              </span>
              <ul>
                {lesson.pitfalls.map((p, i) => (
                  <li key={i}>
                    <span className="pitfall-x">×</span>
                    <span>
                      <RichText text={p} />
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </section>

          <section className="lesson-practice">
            <div className="lp-icon">
              <Target size={21} />
            </div>
            <div>
              <span className="lt-kicker">PRACTICE · 现在就练</span>
              <p>
                <RichText text={lesson.practice} />
              </p>
            </div>
          </section>

          {lesson.quiz?.length > 0 && <LessonQuiz key={lesson.id} quiz={lesson.quiz} />}

          <section className="lesson-complete-card">
            <div>
              <span className="eyebrow">PROGRESS</span>
              <h2>{done ? '这一课已完成。' : '学完这一课了吗？'}</h2>
              <p>
                {done
                  ? '进度已保存在本机浏览器。可以继续下一课，或回到课程体系查看整体进度。'
                  : '点击右侧按钮标记完成，系统会自动把你带到下一课。标记只是学习记录，不是实盘资格证明。'}
              </p>
            </div>
            <button
              type="button"
              className={`btn ${done ? 'btn-outline' : 'btn-dark'} btn-lg`}
              onClick={() => markLesson(lesson.id, !done)}
            >
              {done ? (
                <>
                  <CheckCircle2 size={18} /> 已完成 · 点击取消
                </>
              ) : (
                <>
                  <Check size={18} /> 标记为已完成
                </>
              )}
            </button>
          </section>

          <nav className="lesson-pager" aria-label="上一课与下一课">
            {adjacent.prev ? (
              <Link to={`/learn/${adjacent.prev.id}`} className="pager-card pager-prev">
                <span>
                  <ArrowLeft size={15} /> 上一课
                </span>
                <strong>{adjacent.prev.title}</strong>
                <em>{adjacent.prev.titleEn}</em>
              </Link>
            ) : (
              <span className="pager-card pager-disabled">
                <span>已经是第一课</span>
                <strong>从课程体系开始</strong>
              </span>
            )}
            {adjacent.next ? (
              <Link to={`/learn/${adjacent.next.id}`} className="pager-card pager-next">
                <span>
                  下一课 <ArrowRight size={15} />
                </span>
                <strong>{adjacent.next.title}</strong>
                <em>{adjacent.next.titleEn}</em>
              </Link>
            ) : (
              <Link to="/quiz" className="pager-card pager-next">
                <span>
                  全部课程完成 <ArrowRight size={15} />
                </span>
                <strong>去自测中心做综合测试</strong>
                <em>Quiz Center</em>
              </Link>
            )}
          </nav>
        </article>
      </div>
    </div>
  );
}
