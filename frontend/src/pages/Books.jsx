import { useEffect, useState } from 'react';
import { Navigate, useLocation, useNavigate, useParams } from 'react-router-dom';
import Reveal from '../components/Reveal/Reveal.jsx';
import ClassToggle from '../components/ClassToggle/ClassToggle.jsx';
import BookCard from '../components/BookCard/BookCard.jsx';
import Toast from '../components/Toast/Toast.jsx';
import { fetchBooks } from '../api/books.js';
import { API_BASE } from '../api/config.js';
import { SITE } from '../seo/context.js';
import booksSnapshot from '../data/booksSnapshot.json';
import { useSeo } from '../hooks/useSeo.js';
import { booksPath } from '../seo/resourceRoutes.js';
import { readSharedFilters, saveSharedFilters } from '../utils/sharedFilters.js';
import './Books.css';

function Skeleton() {
  return Array.from({ length: 6 }, (_, i) => (
    <div key={i} className="bskel">
      <div className="bskel__plate" />
      <div className="bskel__line" />
      <div className="bskel__btn" />
    </div>
  ));
}

export default function Books() {
  const { classLevel: classSlug } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const classLevel = classSlug === 'class-12' ? 12 : classSlug === 'class-11' ? 11
    : Number(readSharedFilters().classLevel) || 11;
  useSeo({
    title: `Class ${classLevel} Books Sindh Board | STBB Textbooks Free PDF`,
    description: `Browse Class ${classLevel} Sindh Board textbook PDFs by subject. Read or download available STBB books.`,
    path: booksPath(classLevel),
  });

  const [state, setState] = useState(() => ({ status: 'ready', items: (booksSnapshot[classLevel] || []).map((book) => ({
    ...book, cover: book.cover ? new URL(book.cover, new URL(API_BASE, typeof window === 'undefined' ? SITE : window.location.origin)).toString() : null,
  })) }));
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    saveSharedFilters({ classLevel });
  }, [classLevel]);

  useEffect(() => {
    const ctrl = new AbortController();
    // keep the old books on screen (dimmed) while the new ones load
    setState((s) => ({ status: s.items.length ? 'refreshing' : 'loading', items: s.items }));
    fetchBooks({ classLevel, signal: ctrl.signal })
      .then((data) => setState({ status: 'ready', items: data.items }))
      .catch((err) => { if (err.name !== 'AbortError') setState((current) => current.items.length
        ? { status: 'ready', items: current.items } : { status: 'error', items: [] }); });
    return () => ctrl.abort();
  }, [classLevel, retry]);

  if (!classSlug || location.search) return <Navigate to={booksPath(classLevel)} replace />;

  return (
    <section className="container books">
      <header className="bhead">
        <Reveal as="p" className="bhead__eyebrow">Sindh Board</Reveal>
        <h1 className="bhead__title">
          <Reveal as="span" variant="line" delay={80}>Class 11 and Class 12</Reveal>
          <Reveal as="span" variant="line" delay={160}>Books</Reveal>
        </h1>
        <Reveal as="p" delay={260} className="bhead__sub">Downloadable Free PDFs</Reveal>
        <Reveal delay={340}><ClassToggle value={classLevel} onChange={(value) => { saveSharedFilters({ classLevel: value }); navigate(booksPath(value)); }} /></Reveal>
      </header>

      {state.status === 'loading' && <div className="bgrid"><Skeleton /></div>}

      {state.status === 'error' && (
        <div className="bmessage glass">
          <h2>Couldn't load books</h2>
          <p>Check your connection and try again.</p>
          <button type="button" className="btn btn--dark" onClick={() => setRetry((r) => r + 1)}>Try again</button>
        </div>
      )}

      {state.status === 'ready' && state.items.length === 0 && (
        <div className="bmessage glass">
          <h2>No books yet for Class {classLevel}</h2>
          <p>They will be added soon.</p>
        </div>
      )}

      {(state.status === 'ready' || state.status === 'refreshing') && state.items.length > 0 && (
        <div className={`bgrid${state.status === 'refreshing' ? ' is-refreshing' : ''}`}>
          {state.items.map((book, i) => (
            <Reveal key={book.id} delay={(i % 3) * 90}>
              <BookCard book={book} />
            </Reveal>
          ))}
        </div>
      )}

      <Toast />
    </section>
  );
}
