import { HashRouter, Route, Routes } from 'react-router-dom';
import Layout from './components/Layout.jsx';
import Home from './pages/Home.jsx';
import Learn from './pages/Learn.jsx';
import Lesson from './pages/Lesson.jsx';
import Models from './pages/Models.jsx';
import Tools from './pages/Tools.jsx';
import Glossary from './pages/Glossary.jsx';
import Quiz from './pages/Quiz.jsx';
import Evidence from './pages/Evidence.jsx';
import NotFound from './pages/NotFound.jsx';
import { ProgressProvider } from './lib/progress.jsx';

export default function App() {
  return (
    <ProgressProvider>
      <HashRouter>
        <Routes>
          <Route element={<Layout />}>
            <Route index element={<Home />} />
            <Route path="learn" element={<Learn />} />
            <Route path="learn/:lessonId" element={<Lesson />} />
            <Route path="models" element={<Models />} />
            <Route path="tools" element={<Tools />} />
            <Route path="glossary" element={<Glossary />} />
            <Route path="quiz" element={<Quiz />} />
            <Route path="evidence" element={<Evidence />} />
            <Route path="*" element={<NotFound />} />
          </Route>
        </Routes>
      </HashRouter>
    </ProgressProvider>
  );
}
