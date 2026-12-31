import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Compass } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="page not-found-page">
      <div className="container narrow">
        <div className="nf-mark">
          <Compass size={30} />
        </div>
        <span className="eyebrow">404 · PAGE NOT FOUND</span>
        <h1>这条流动性路径不存在。</h1>
        <p>你访问的页面可能已经移动或链接有误。回到首页，或者从课程体系重新开始。</p>
        <div className="nf-actions">
          <Link to="/" className="btn btn-dark">
            <ArrowLeft size={16} /> 返回首页
          </Link>
          <Link to="/learn" className="btn btn-outline">
            浏览课程体系 <ArrowRight size={16} />
          </Link>
        </div>
      </div>
    </div>
  );
}
