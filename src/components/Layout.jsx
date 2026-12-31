import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { ArrowUpRight, Menu, X } from 'lucide-react';
import Logo from './Logo.jsx';
import { formatHMS, formatNYDate, getNYParts } from '../lib/time.js';

const NAV = [
  { to: '/', label: '首页', end: true },
  { to: '/learn', label: '课程体系' },
  { to: '/models', label: '模型手册' },
  { to: '/tools', label: '交易台' },
  { to: '/glossary', label: '术语词典' },
  { to: '/quiz', label: '自测中心' },
  { to: '/evidence', label: '证据与来源' },
];

function TopBar() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const t = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(t);
  }, []);
  const p = getNYParts(now);
  return (
    <div className="topbar">
      <div className="container topbar-inner">
        <span className="topbar-note">独立学习站 · 非 ICT 官方 · 仅用于教育，不构成投资建议</span>
        <span className="topbar-clock" aria-label="纽约当前时间">
          <span className="live-dot" />
          纽约 {formatNYDate(now)} · {formatHMS(now)} {p.tzName}
        </span>
      </div>
    </div>
  );
}

function Header() {
  const [open, setOpen] = useState(false);

  return (
    <header className="site-header">
      <div className="container header-inner">
        <Logo />
        <nav className="desktop-nav" aria-label="主导航">
          {NAV.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
            >
              {item.label}
            </NavLink>
          ))}
        </nav>
        <div className="header-actions">
          <Link to="/learn/what-is-ict" className="btn btn-sm btn-dark header-cta">
            开始学习
            <ArrowUpRight size={15} />
          </Link>
          <button
            type="button"
            className="icon-btn menu-toggle"
            aria-label={open ? '关闭菜单' : '打开菜单'}
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>
      {open && (
        <div className="mobile-menu">
          <nav className="mobile-nav" aria-label="移动端导航">
            {NAV.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => setOpen(false)}
                className={({ isActive }) => `mobile-link ${isActive ? 'active' : ''}`}
              >
                <span>{item.label}</span>
                <ArrowUpRight size={16} />
              </NavLink>
            ))}
          </nav>
          <Link to="/learn/what-is-ict" className="btn btn-gold btn-block" onClick={() => setOpen(false)}>
            从第 1 课开始
          </Link>
        </div>
      )}
    </header>
  );
}

function Footer() {
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-grid">
          <div className="footer-brand">
            <Logo light />
            <p>
              一个独立、非官方的 ICT 学习站：用中文讲清概念，保留英文术语，把“看懂”推进到“能验证”。
            </p>
            <div className="footer-chips">
              <span>40 节精讲</span>
              <span>原创图解</span>
              <span>互动工具</span>
              <span>证据导向</span>
            </div>
          </div>
          <div className="footer-col">
            <h4>学习</h4>
            <Link to="/learn">课程体系</Link>
            <Link to="/learn/what-is-ict">从第 1 课开始</Link>
            <Link to="/models">模型手册</Link>
            <Link to="/quiz">自测中心</Link>
            <Link to="/glossary">术语词典</Link>
          </div>
          <div className="footer-col">
            <h4>交易台</h4>
            <Link to="/tools?tab=clock">时段时钟</Link>
            <Link to="/tools?tab=position">仓位与风控</Link>
            <Link to="/tools?tab=checklist">交易检查清单</Link>
            <Link to="/tools?tab=expectancy">期望值实验室</Link>
            <Link to="/tools?tab=ote">OTE 计算器</Link>
          </div>
          <div className="footer-col">
            <h4>关于</h4>
            <Link to="/evidence">证据与来源</Link>
            <Link to="/evidence#sources">参考资料</Link>
            <a href="https://theinnercircletrader.com/" target="_blank" rel="noreferrer">
              ICT 官方网站 <ArrowUpRight size={13} />
            </a>
            <a href="https://www.youtube.com/channel/UCtjxa77NqamhVC8atV85Rog" target="_blank" rel="noreferrer">
              ICT YouTube 频道 <ArrowUpRight size={13} />
            </a>
          </div>
        </div>
        <div className="footer-disclaimer" id="disclaimer">
          <strong>风险提示：</strong>
          本站内容仅用于金融教育与学习研究，不构成投资建议、交易推荐或收益承诺。差价合约、期货、外汇与杠杆产品风险极高，可能导致本金全部损失。历史回测与模拟结果不代表未来表现。ICT 教学中的部分叙事无法由公开数据验证，请独立判断并为自己的交易决策负责。本站与 Michael J. Huddleston、The Inner Circle Trader 及其关联方无任何隶属或合作关系。
        </div>
        <div className="footer-bottom">
          <span>© 2026 ICT 结构研习社 · ICT Structure Lab</span>
          <span>资料核对日期：2026-12-31 · 所有示意图均为原创教学示意，不构成行情预测</span>
        </div>
      </div>
    </footer>
  );
}

const PAGE_TITLES = {
  '/': 'ICT 结构研习社 · 系统学习 ICT 交易技术',
  '/learn': '课程体系 · ICT 结构研习社',
  '/models': '模型手册 · ICT 结构研习社',
  '/tools': '交易台 · ICT 结构研习社',
  '/glossary': '术语词典 · ICT 结构研习社',
  '/quiz': '自测中心 · ICT 结构研习社',
  '/evidence': '证据与来源 · ICT 结构研习社',
};

function ScrollToTop() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (PAGE_TITLES[pathname]) {
      document.title = PAGE_TITLES[pathname];
    } else if (pathname.startsWith('/learn/')) {
      document.title = '课程精讲 · ICT 结构研习社';
    } else {
      document.title = 'ICT 结构研习社';
    }
  }, [pathname]);
  useEffect(() => {
    if (hash) {
      const el = document.getElementById(hash.replace('#', ''));
      if (el) {
        el.scrollIntoView({ behavior: 'auto', block: 'start' });
        return;
      }
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [pathname, hash]);
  return null;
}

export default function Layout() {
  return (
    <div className="app-shell">
      <ScrollToTop />
      <TopBar />
      <Header />
      <main className="site-main">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}
