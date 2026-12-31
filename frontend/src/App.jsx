import { useEffect, useRef } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import { installLocalLinkTracking, trackLocal } from './utils/analytics.js';
import SmoothScroll from './components/SmoothScroll.jsx';
import Background from './components/Background/Background.jsx';
import Navbar from './components/Navbar/Navbar.jsx';
import Footer from './components/Footer/Footer.jsx';
import FAQ from './components/FAQ/FAQ.jsx';
import Home from './pages/Home.jsx';
import PastPapers from './pages/PastPapers.jsx';
import PaperResults from './pages/PaperResults.jsx';
import Developer from './pages/Developer.jsx';
import Books from './pages/Books.jsx';
import Notes, { LegacyNotesResults, NotesResults } from './pages/Notes.jsx';
import Quiz from './pages/Quiz.jsx';
import QuizPlay from './pages/QuizPlay.jsx';
import { ClassPapers, SubjectPapers, NotFound } from './pages/StudyPages.jsx';

export default function App() {
  const location = useLocation();
  const previousSection = useRef(null);
  useEffect(() => installLocalLinkTracking(), []);
  useEffect(() => {
    const section = location.pathname === '/' ? 'Home' : ({ papers: 'Papers', books: 'Books', notes: 'Notes', quiz: 'Quiz', developer: 'Developer' })[location.pathname.split('/')[1]];
    if (section && section !== previousSection.current) trackLocal({ type: 'page_view', page: section });
    previousSection.current = section;
  }, [location.pathname]);
  return (
    <>
      <Background />
      <div className="app">
        <SmoothScroll />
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
            <Route path="/books/:classLevel" element={<Books />} />
            <Route path="/notes" element={<Notes />} />
            <Route path="/notes/results" element={<LegacyNotesResults />} />
            <Route path="/notes/:classLevel/:subjectSlug" element={<NotesResults />} />
            <Route path="/notes/:classLevel/:subjectSlug/:view" element={<NotesResults />} />
            <Route path="/quiz" element={<Quiz />} />
            <Route path="/quiz/:classLevel/:subjectSlug" element={<Quiz />} />
            <Route path="/quiz/play" element={<QuizPlay />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
          <FAQ key={location.pathname} />
        </main>
        <Footer />
      </div>
    </>
  );
}
