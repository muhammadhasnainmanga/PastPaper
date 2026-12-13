import { useEffect } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import Background from './components/Background/Background.jsx';
import Navbar from './components/Navbar/Navbar.jsx';
import Footer from './components/Footer/Footer.jsx';
import Home from './pages/Home.jsx';
import PastPapers from './pages/PastPapers.jsx';
import PaperResults from './pages/PaperResults.jsx';
import Developer from './pages/Developer.jsx';
import Books from './pages/Books.jsx';
import Quiz from './pages/Quiz.jsx';
import QuizPlay from './pages/QuizPlay.jsx';
import { ClassPapers, SubjectPapers, NotFound } from './pages/StudyPages.jsx';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  return null;
}

export default function App() {
  const location = useLocation();
  return (
    <>
      <Background />
      <div className="app">
        <ScrollToTop />
        <Navbar />
        <main key={location.pathname} className="page">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/papers" element={<PastPapers />} />
            <Route path="/papers/class-11" element={<ClassPapers level={11} />} />
            <Route path="/papers/class-12" element={<ClassPapers level={12} />} />
            <Route path="/papers/class-11/:subjectSlug" element={<SubjectPapers level={11} />} />
            <Route path="/papers/class-12/:subjectSlug" element={<SubjectPapers level={12} />} />
            <Route path="/papers/results" element={<PaperResults />} />
            <Route path="/developer" element={<Developer />} />
            <Route path="/books" element={<Books />} />
            <Route path="/quiz" element={<Quiz />} />
            <Route path="/quiz/play" element={<QuizPlay />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </main>
        <Footer />
      </div>
    </>
  );
}
