import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronRight,
  History,
  RotateCcw,
  Shuffle,
  Sparkles,
  Target,
  Trophy,
  X,
  XCircle,
} from 'lucide-react';
import { ChapterIcon, ProgressRing } from '../components/ui.jsx';
import { chapters, quizBank } from '../data/course/index.js';
import { useProgress } from '../lib/progress.jsx';

const LEVELS = [
  { id: 'quick', title: '快速自测', en: 'Quick 10', count: 10, minutes: '约 5 分钟', desc: '从全部题库随机抽 10 题，适合每天花几分钟检验记忆。', icon: Sparkles, color: '#0f6b4d' },
  { id: 'standard', title: '标准自测', en: 'Standard 20', count: 20, minutes: '约 10 分钟', desc: '随机 20 题，覆盖八个模块，更接近一次完整的阶段测验。', icon: Target, color: '#2563a8' },
  { id: 'challenge', title: '全题库挑战', en: 'Full Challenge', count: quizBank.length, minutes: '约 30–40 分钟', desc: `一次做完全部 ${quizBank.length} 题，适合学完课程后的总复习。`, icon: Trophy, color: '#b7791f' },
];

function shuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function scoreTone(pct) {
  if (pct >= 90) return { label: '非常扎实', color: '#0f6b4d', text: '概念掌握得很稳。可以进入回测与模型练习，把知识变成可执行流程。' };
  if (pct >= 75) return { label: '掌握不错', color: '#2563a8', text: '大部分概念已经清楚。把错题对应的课程再读一遍，然后尝试章节专测。' };
  if (pct >= 60) return { label: '基础尚可', color: '#b7791f', text: '及格线附近。建议回到错题对应的章节，重点复习 FVG、OB、MSS、时段与风控。' };
  return { label: '需要复习', color: '#b91c1c', text: '不用灰心——这正是自测的意义。先回到课程体系按顺序重读错题对应的课程，再来一次。' };
}

export default function Quiz() {
  const { quizHistory, addQuizAttempt } = useProgress();
  const [config, setConfig] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [finished, setFinished] = useState(false);
  const [reviewFilter, setReviewFilter] = useState('wrong');

  const chapterCounts = useMemo(() => {
    const map = {};
    quizBank.forEach((q) => {
      map[q.chapterId] = (map[q.chapterId] || 0) + 1;
    });
    return map;
  }, []);

  const bestPct = useMemo(() => {
    if (!quizHistory.length) return null;
    return Math.max(...quizHistory.map((h) => Math.round((h.score / h.total) * 100)));
  }, [quizHistory]);

  const startQuiz = (cfg) => {
    let qs;
    if (cfg.kind === 'chapter') {
      qs = shuffle(quizBank.filter((q) => q.chapterId === cfg.chapterId));
    } else {
      const mode = LEVELS.find((l) => l.id === cfg.modeId) || LEVELS[0];
      qs = shuffle(quizBank).slice(0, mode.count);
    }
    setConfig(cfg);
    setQuestions(qs);
    setIndex(0);
    setAnswers({});
    setFinished(false);
    setReviewFilter('wrong');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const backHome = () => {
    setConfig(null);
    setQuestions([]);
    setFinished(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const current = questions[index];
  const currentAns = current ? answers[current.id] : null;
  const submitted = !!currentAns?.submitted;

  const selectOption = (oi) => {
    if (!current || submitted) return;
    setAnswers((prev) => ({ ...prev, [current.id]: { selected: oi, submitted: false } }));
  };

  const submitAnswer = () => {
    if (!current || currentAns?.selected === undefined || submitted) return;
    const nextAnswers = { ...answers, [current.id]: { selected: currentAns.selected, submitted: true } };
    setAnswers(nextAnswers);
    if (index === questions.length - 1) {
      const score = questions.filter((q) => nextAnswers[q.id]?.selected === q.answer).length;
      addQuizAttempt({ title: config.title, kind: config.kind, score, total: questions.length });
      setFinished(true);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const goNext = () => {
    if (index < questions.length - 1) {
      setIndex((i) => i + 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  /* ------------------------- START SCREEN ------------------------- */
  if (!config) {
    return (
      <div className="page quiz-page">
        <section className="page-hero quiz-hero">
          <div className="container">
            <div className="breadcrumb">
              <Link to="/">首页</Link>
              <span>/</span>
              <span>自测中心</span>
            </div>
            <span className="eyebrow light">QUIZ CENTER · 自测中心</span>
            <h1>
              自测不是考试，
              <br />
              是找出“以为懂了”的地方。
            </h1>
            <p className="page-hero-lead">
              题库共 {quizBank.length} 道单选题，全部来自 40 节课程的“本课小测”，覆盖八个模块。每次答题都会立即给出解析；成绩只保存在本机浏览器，用来观察自己的复习进度。
            </p>
          </div>
        </section>

        <section className="section quiz-start">
          <div className="container">
            <div className="quiz-start-grid">
              <div>
                <h2 className="quiz-block-title">选择一种自测方式</h2>
                <div className="quiz-modes">
                  {LEVELS.map((m) => {
                    const Icon = m.icon;
                    return (
                      <button
                        key={m.id}
                        type="button"
                        className="quiz-mode"
                        style={{ '--mode-color': m.color }}
                        onClick={() => startQuiz({ kind: 'random', modeId: m.id, title: `${m.title}（${m.count} 题）` })}
                      >
                        <span className="qm-icon">
                          <Icon size={24} />
                        </span>
                        <span className="qm-main">
                          <span className="qm-en">{m.en}</span>
                          <strong>{m.title}</strong>
                          <span className="qm-count">{m.count} 题 · {m.minutes}</span>
                          <span className="qm-desc">{m.desc}</span>
                        </span>
                        <span className="qm-go">
                          开始 <ArrowRight size={16} />
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <aside className="quiz-record">
                <div className="qr-head">
                  <History size={18} />
                  <h3>我的记录</h3>
                </div>
                {bestPct === null ? (
                  <div className="qr-empty">
                    <Target size={30} />
                    <strong>还没有测验记录</strong>
                    <p>完成任意一次自测后，这里会显示你的最佳正确率与最近几次成绩。</p>
                  </div>
                ) : (
                  <>
                    <div className="qr-best">
                      <ProgressRing value={bestPct} size={72} stroke={6} color="#0f6b4d" />
                      <div>
                        <span>历史最佳正确率</span>
                        <strong>{bestPct}%</strong>
                        <em>共完成 {quizHistory.length} 次自测</em>
                      </div>
                    </div>
                    <ul className="qr-list">
                      {quizHistory.slice(0, 6).map((h, i) => {
                        const pct = Math.round((h.score / h.total) * 100);
                        return (
                          <li key={i}>
                            <span className="qr-list-title">{h.title}</span>
                            <span className="qr-list-score" style={{ color: scoreTone(pct).color }}>
                              {h.score}/{h.total} · {pct}%
                            </span>
                          </li>
                        );
                      })}
                    </ul>
                  </>
                )}
              </aside>
            </div>

            <div className="quiz-chapters-head">
              <div>
                <h2 className="quiz-block-title">按章节专项练习</h2>
                <p>想针对性复习某个模块？直接选择对应章节的题库。</p>
              </div>
            </div>
            <div className="quiz-chapters">
              {chapters.map((c) => {
                const count = chapterCounts[c.id] || 0;
                return (
                  <button
                    key={c.id}
                    type="button"
                    className="quiz-chapter-card"
                    style={{ '--accent': c.accent }}
                    onClick={() => startQuiz({ kind: 'chapter', chapterId: c.id, title: `第 ${c.number} 章 · ${c.title} 专测` })}
                  >
                    <span className="qcc-icon">
                      <ChapterIcon name={c.icon} size={20} />
                    </span>
                    <span className="qcc-text">
                      <em>
                        CHAPTER {c.number} · {c.titleEn}
                      </em>
                      <strong>{c.title}</strong>
                      <span>{count} 道题</span>
                    </span>
                    <ChevronRight size={18} className="qcc-arrow" />
                  </button>
                );
              })}
            </div>
          </div>
        </section>
      </div>
    );
  }

  /* ------------------------- RESULT SCREEN ------------------------- */
  if (finished) {
    const score = questions.filter((q) => answers[q.id]?.selected === q.answer).length;
    const pct = Math.round((score / questions.length) * 100);
    const tone = scoreTone(pct);
    const wrong = questions.filter((q) => answers[q.id]?.selected !== q.answer);
    const reviewList = reviewFilter === 'wrong' ? wrong : questions;
    return (
      <div className="page quiz-page quiz-result-page">
        <section className="section quiz-result">
          <div className="container narrow-medium">
            <button type="button" className="text-btn quiz-back-link" onClick={backHome}>
              <ArrowLeft size={15} /> 返回自测中心
            </button>
            <div className="result-card">
              <div className="result-top">
                <ProgressRing value={pct} size={128} stroke={10} color={tone.color} />
                <div className="result-copy">
                  <span className="eyebrow">RESULT · 测验结果</span>
                  <h1>{tone.label}</h1>
                  <p className="result-score">
                    答对 <strong>{score}</strong> / {questions.length} 题 · 正确率 <strong>{pct}%</strong>
                  </p>
                  <p className="result-desc">{tone.text}</p>
                  <span className="result-mode">{config.title}</span>
                </div>
              </div>
              <div className="result-actions">
                <button type="button" className="btn btn-dark" onClick={() => startQuiz(config)}>
                  <RotateCcw size={16} /> 再做一次（重新随机）
                </button>
                <button type="button" className="btn btn-outline" onClick={backHome}>
                  <Shuffle size={16} /> 选择其他模式
                </button>
              </div>
            </div>

            <div className="review-head">
              <div>
                <h2>答题回顾</h2>
                <p>
                  共 {questions.length} 题，答错 {wrong.length} 题。每道题下方都有解析与对应课程链接。
                </p>
              </div>
              <div className="review-filter">
                <button type="button" className={reviewFilter === 'wrong' ? 'active' : ''} onClick={() => setReviewFilter('wrong')}>
                  只看错题（{wrong.length}）
                </button>
                <button type="button" className={reviewFilter === 'all' ? 'active' : ''} onClick={() => setReviewFilter('all')}>
                  全部题目（{questions.length}）
                </button>
              </div>
            </div>

            {reviewList.length === 0 ? (
              <div className="review-perfect">
                <CheckCircle2 size={26} />
                <div>
                  <strong>全部答对，没有错题！</strong>
                  <span>可以切换到“全部题目”回顾解析，或选择更高难度的自测模式。</span>
                </div>
              </div>
            ) : (
              <div className="review-list">
                {reviewList.map((q, i) => {
                  const ans = answers[q.id];
                  const ok = ans?.selected === q.answer;
                  const picked = ans?.selected;
                  return (
                    <article key={q.id} className={`review-item ${ok ? 'ok' : 'bad'}`}>
                      <div className="review-item-head">
                        <span className="review-status">{ok ? <CheckCircle2 size={17} /> : <XCircle size={17} />}</span>
                        <div>
                          <span className="review-meta">
                            第 {q.chapterNumber} 章 · {q.chapterTitle} / {q.lessonTitle}
                          </span>
                          <h3>
                            {i + 1}. {q.question}
                          </h3>
                        </div>
                      </div>
                      <div className="review-options">
                        {q.options.map((opt, oi) => {
                          let cls = '';
                          if (oi === q.answer) cls = 'correct';
                          else if (oi === picked) cls = 'wrong';
                          return (
                            <div key={oi} className={`review-option ${cls}`}>
                              <span className="ro-letter">{String.fromCharCode(65 + oi)}</span>
                              <span>{opt}</span>
                              {oi === q.answer && <Check size={15} />}
                              {oi === picked && oi !== q.answer && <X size={15} />}
                            </div>
                          );
                        })}
                      </div>
                      <div className="review-explain">
                        <strong>解析</strong>
                        <p>{q.explanation}</p>
                      </div>
                      <Link to={`/learn/${q.lessonId}`} className="text-link review-lesson-link">
                        <BookOpen size={15} /> 复习《{q.lessonTitle}》 <ArrowRight size={14} />
                      </Link>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        </section>
      </div>
    );
  }

  /* ------------------------- QUIZ SCREEN ------------------------- */
  const isPicked = currentAns?.selected !== undefined;
  const progressPct = ((index + (submitted ? 1 : 0)) / questions.length) * 100;
  const runningCorrect = questions.filter((q) => answers[q.id]?.submitted && answers[q.id]?.selected === q.answer).length;
  const answeredCount = Object.values(answers).filter((a) => a.submitted).length;

  return (
    <div className="page quiz-page quiz-play-page">
      <section className="quiz-play">
        <div className="container narrow-medium">
          <div className="play-top">
            <button type="button" className="text-btn play-quit" onClick={backHome}>
              <ArrowLeft size={15} /> 退出测验
            </button>
            <span className="play-title">{config.title}</span>
            <span className="play-score">
              已答对 <strong>{runningCorrect}</strong> / {answeredCount || 0}
            </span>
          </div>
          <div className="play-progress">
            <div className="play-progress-bar">
              <span style={{ width: `${progressPct}%` }} />
            </div>
            <span>
              第 <strong>{index + 1}</strong> / {questions.length} 题
            </span>
          </div>

          <div className="play-card">
            <div className="play-meta">
              <span className="play-chapter">{current.chapterTitle}</span>
              <span className="play-lesson">{current.lessonTitle}</span>
            </div>
            <h1>{current.question}</h1>
            <div className="play-options">
              {current.options.map((opt, oi) => {
                const picked = currentAns?.selected === oi;
                const correct = current.answer === oi;
                let cls = '';
                if (submitted) {
                  if (correct) cls = 'correct';
                  else if (picked) cls = 'wrong';
                  else cls = 'muted';
                } else if (picked) cls = 'picked';
                return (
                  <button
                    key={oi}
                    type="button"
                    className={`play-option ${cls}`}
                    disabled={submitted}
                    onClick={() => selectOption(oi)}
                  >
                    <span className="po-letter">{String.fromCharCode(65 + oi)}</span>
                    <span className="po-text">{opt}</span>
                    {submitted && correct && (
                      <span className="po-mark ok">
                        <Check size={17} />
                      </span>
                    )}
                    {submitted && picked && !correct && (
                      <span className="po-mark bad">
                        <X size={17} />
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {submitted && (
              <div className={`play-explain ${isPicked && currentAns.selected === current.answer ? 'ok' : 'bad'}`}>
                <strong>{currentAns.selected === current.answer ? '回答正确' : '回答错误'}</strong>
                <p>{current.explanation}</p>
                <Link to={`/learn/${current.lessonId}`} className="text-link">
                  回顾《{current.lessonTitle}》 <ArrowRight size={14} />
                </Link>
              </div>
            )}

            <div className="play-actions">
              {!submitted ? (
                <button type="button" className="btn btn-dark btn-lg" disabled={!isPicked} onClick={submitAnswer}>
                  确认答案
                </button>
              ) : index < questions.length - 1 ? (
                <button type="button" className="btn btn-dark btn-lg" onClick={goNext}>
                  下一题 <ArrowRight size={17} />
                </button>
              ) : (
                <span className="play-finishing">
                  <CheckCircle2 size={17} /> 正在生成结果…
                </span>
              )}
              {!submitted && (
                <span className="play-hint">
                  {isPicked ? '已选择，点击“确认答案”查看解析' : '选择一个你认为最准确的选项'}
                </span>
              )}
            </div>
          </div>

          <p className="play-foot">答错不是失败——它指出了你真正需要回去读的那一段。</p>
        </div>
      </section>
    </div>
  );
}
