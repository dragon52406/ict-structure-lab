import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowRight, BookOpen, Languages, Search, X } from 'lucide-react';
import { glossary, glossaryCategories, searchGlossary } from '../data/glossary.js';

const PAGE_SIZE = 24;

const CAT_COLORS = {
  基础: '#0f6b4d',
  流动性: '#2563a8',
  结构: '#6b46c1',
  阵列: '#b7791f',
  时间: '#b91c1c',
  模型: '#0e7490',
  风控: '#047857',
};

export default function Glossary() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialQ = searchParams.get('q') || '';
  const [query, setQuery] = useState(initialQ);
  const [category, setCategory] = useState('全部');
  const [visible, setVisible] = useState(PAGE_SIZE);
  const resultsRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    const qp = searchParams.get('q');
    if (qp !== null && qp !== query) {
      setQuery(qp);
      setCategory('全部');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  useEffect(() => {
    setVisible(PAGE_SIZE);
  }, [query, category]);

  const sorted = useMemo(
    () => glossary.slice().sort((a, b) => a.en.localeCompare(b.en, 'en', { sensitivity: 'base' })),
    [],
  );

  const counts = useMemo(() => {
    const c = { 全部: glossary.length };
    glossary.forEach((item) => {
      c[item.category] = (c[item.category] || 0) + 1;
    });
    return c;
  }, []);

  const filtered = useMemo(() => searchGlossary(sorted, query, category), [sorted, query, category]);
  const shown = filtered.slice(0, visible);
  const hasMore = visible < filtered.length;

  const submitSearch = (e) => {
    e.preventDefault();
    const q = query.trim();
    if (q) setSearchParams({ q }, { replace: true });
    else setSearchParams({}, { replace: true });
    if (resultsRef.current) {
      resultsRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const clearAll = () => {
    setQuery('');
    setCategory('全部');
    setSearchParams({}, { replace: true });
    inputRef.current?.focus();
  };

  const pickCategory = (cat) => {
    setCategory(cat);
    if (resultsRef.current) {
      const top = resultsRef.current.getBoundingClientRect().top;
      if (top < 80) resultsRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const loadMore = () => {
    setVisible((v) => v + PAGE_SIZE);
  };

  return (
    <div className="page glossary-page">
      <section className="page-hero glossary-hero">
        <div className="container">
          <div className="breadcrumb">
            <Link to="/">首页</Link>
            <span>/</span>
            <span>术语词典</span>
          </div>
          <div className="glossary-hero-grid">
            <div>
              <span className="eyebrow light">GLOSSARY · 术语词典</span>
              <h1>
                中文读懂，
                <br />
                英文不忘。
              </h1>
              <p className="page-hero-lead">
                {glossary.length} 个 ICT 核心术语，按英文名称 A–Z 排列。每个词条包含英文原名、中文译名、类别与解释；支持中英文混合搜索，也支持按模块筛选。
              </p>
            </div>
            <div className="glossary-hero-side">
              <div className="ghs-item">
                <Languages size={19} />
                <div>
                  <strong>保留英文原词</strong>
                  <span>每个术语同时给出英文全称、缩写与中文解释，避免只记中文导致看原始教学时对不上号。</span>
                </div>
              </div>
              <div className="ghs-item">
                <BookOpen size={19} />
                <div>
                  <strong>标注易混与争议</strong>
                  <span>例如 CHoCH 与 MSS、CE 与 Mean Threshold、FVG 与 Volume Imbalance，词条里直接说明区别。</span>
                </div>
              </div>
            </div>
          </div>

          <form className="glossary-search" onSubmit={submitSearch} role="search">
            <Search size={21} />
            <input
              ref={inputRef}
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="搜索术语：例如 FVG、订单块、liquidity、OTE、CISD…"
              aria-label="搜索术语"
            />
            {query && (
              <button type="button" className="glossary-clear" onClick={() => setQuery('')} aria-label="清空搜索">
                <X size={17} />
              </button>
            )}
            <button type="submit" className="btn btn-gold btn-sm">
              搜索
            </button>
          </form>
        </div>
      </section>

      <section className="section glossary-main" ref={resultsRef}>
        <div className="container">
          <div className="glossary-cats" role="tablist" aria-label="按类别筛选">
            {glossaryCategories.map((cat) => (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={category === cat}
                className={`glossary-cat ${category === cat ? 'active' : ''}`}
                style={{ '--cat-color': CAT_COLORS[cat] || '#0f6b4d' }}
                onClick={() => pickCategory(cat)}
              >
                {cat}
                <span>{counts[cat] || 0}</span>
              </button>
            ))}
          </div>

          <div className="glossary-result-bar">
            <span>
              {query.trim() || category !== '全部' ? (
                <>
                  找到 <strong>{filtered.length}</strong> 个术语
                  {query.trim() && (
                    <>
                      ，关键词 “<strong>{query.trim()}</strong>”
                    </>
                  )}
                  {category !== '全部' && (
                    <>
                      ，类别 “<strong>{category}</strong>”
                    </>
                  )}
                </>
              ) : (
                <>
                  全部 <strong>{glossary.length}</strong> 个术语 · 当前显示 {shown.length} 个
                </>
              )}
            </span>
            {(query || category !== '全部') && (
              <button type="button" className="text-btn" onClick={clearAll}>
                清除全部筛选
              </button>
            )}
          </div>

          {filtered.length === 0 ? (
            <div className="empty-state">
              <Search size={30} />
              <h3>没有找到这个术语</h3>
              <p>试试更短的英文关键词（如 “FVG”、“OB”、“SMT”），或切换到「全部」类别。也可以到课程体系里按主题查找。</p>
              <div className="empty-actions">
                <button type="button" className="btn btn-dark btn-sm" onClick={clearAll}>
                  清除筛选
                </button>
                <Link to="/learn" className="btn btn-outline btn-sm">
                  去课程体系 <ArrowRight size={15} />
                </Link>
              </div>
            </div>
          ) : (
            <>
              <div className="glossary-grid">
                {shown.map((item) => {
                  const color = CAT_COLORS[item.category] || '#0f6b4d';
                  return (
                    <article key={item.id} id={`term-${item.id}`} className="term-card" style={{ '--cat-color': color }}>
                      <div className="term-card-top">
                        <span className="term-cat">{item.category}</span>
                        <span className="term-no">{String(sorted.findIndex((g) => g.id === item.id) + 1).padStart(2, '0')}</span>
                      </div>
                      <h2>{item.en}</h2>
                      <h3>{item.zh}</h3>
                      <p>{item.definition}</p>
                    </article>
                  );
                })}
              </div>
              {hasMore && (
                <div className="glossary-more">
                  <span>
                    已显示 {shown.length} / {filtered.length}
                  </span>
                  <button type="button" className="btn btn-outline" onClick={loadMore}>
                    加载更多术语（再显示 {Math.min(PAGE_SIZE, filtered.length - shown.length)} 个）
                  </button>
                </div>
              )}
            </>
          )}

          <div className="glossary-foot">
            <div>
              <strong>术语翻译说明</strong>
              <p>
                中文译名以“看懂 + 能对应英文原词”为目标，不同社区可能存在不同译法（例如 Consequent Encroachment 也译作“相应侵入”“缺口侵入”）。遇到不一致时，以英文原名与原始教学中的定义为准。
              </p>
            </div>
            <Link to="/quiz" className="btn btn-dark">
              去自测中心检验 <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
