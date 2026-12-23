import { useEffect, useMemo, useState } from 'react';
import { Link, Navigate, useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import Select from '../components/Select/Select.jsx';
import Reveal from '../components/Reveal/Reveal.jsx';
import { DownloadIcon, EditIcon, EyeIcon } from '../components/Icons/Icons.jsx';
import { CLASSES, STREAMS, slug } from '../data/streams.js';
import { useSeo } from '../hooks/useSeo.js';
import { fetchNotes, noteDownloadUrl, noteOpenUrl } from '../api/notes.js';
import { API_BASE } from '../api/config.js';
import { SITE } from '../seo/context.js';
import notesSnapshot from '../data/notesSnapshot.json';
import { noteSelection, notesPath } from '../seo/resourceRoutes.js';
import '../components/PaperFinder/PaperFinder.css';
import '../components/ClassToggle/ClassToggle.css';
import './Books.css';
import './Notes.css';

const CLASS_OPTIONS = CLASSES.map(({ value, label }) => ({ value: String(value), label }));
const STREAM_OPTIONS = STREAMS.map(({ id, name }) => ({ value: id, label: name }));
const TYPE_OPTIONS = [
  { value: 'full', label: 'Full Notes' },
  { value: 'chapter', label: 'Chapter-Wise' },
];

function validSelection(params) {
  const level = params.get('class');
  const selection = noteSelection(level, params.get('subject'), params.get('stream'));
  return selection && { ...selection, type: params.get('type') === 'full' ? TYPE_OPTIONS[0] : TYPE_OPTIONS[1] };
}

export function LegacyNotesResults() {
  const [params] = useSearchParams();
  const selection = validSelection(params);
  return <Navigate to={selection ? notesPath(selection.level, slug(selection.subject), selection.type.value) : '/notes'}
    state={selection ? { stream: selection.stream.id } : undefined} replace />;
}

export default function Notes() {
  useSeo({
    title: 'Class 11 & 12 Notes PDF | PastPaper',
    description: 'Browse free Class 11 and 12 notes by stream, subject and chapter.',
    path: '/notes',
  });

  const navigate = useNavigate();
  const location = useLocation();
  const [params] = useSearchParams();
  const [classLevel, setClassLevel] = useState(() => location.state?.classLevel || params.get('class') || '');
  const [streamId, setStreamId] = useState(() => location.state?.stream || params.get('stream') || '');
  const [subject, setSubject] = useState(() => location.state?.subject || params.get('subject') || '');
  const [type, setType] = useState(() => location.state?.type || params.get('type') || '');
  const [openKey, setOpenKey] = useState(null);
  const ctl = (key) => ({
    open: openKey === key,
    onToggle: (next) => setOpenKey((current) => next ? key : current === key ? null : current),
  });

  const stream = STREAMS.find((item) => item.id === streamId);
  const subjectOptions = useMemo(() =>
    stream?.subjects[Number(classLevel)]?.map((name) => ({ value: slug(name), label: name })) || [],
  [stream, classLevel]);
  const selectedSubject = subjectOptions.find((item) => item.value === subject);
  const selectedType = TYPE_OPTIONS.find((item) => item.value === type);
  const ready = Boolean(CLASS_OPTIONS.some((item) => item.value === classLevel) && stream && selectedSubject && selectedType);

  const submit = () => {
    if (!ready) return;
    navigate(notesPath(classLevel, subject, type), { state: { stream: streamId } });
  };

  if (location.search) return <Navigate to="/notes" state={{ classLevel, stream: streamId, subject, type }} replace />;

  return (
    <section className="container finder-page">
      <Reveal className="finder-reveal">
        <div className="finder">
          <div className="finder__card glass">
            <h1 className="finder__title">Notes.</h1>
            <p className="finder__sub">Find notes for your class, stream and subject.</p>
            <div className="finder__grid">
              <Select label="Class" placeholder="Select class" options={CLASS_OPTIONS} value={classLevel}
                onChange={(value) => { setClassLevel(value); setSubject(''); setOpenKey(streamId ? 'subject' : 'stream'); }} {...ctl('class')} />
              <Select label="Stream" placeholder="Select stream" options={STREAM_OPTIONS} value={streamId}
                onChange={(value) => { setStreamId(value); setSubject(''); if (classLevel) setOpenKey('subject'); }} align="right" {...ctl('stream')} />
              <Select label="Subject" placeholder="Select subject" options={subjectOptions} value={selectedSubject?.value || ''}
                onChange={(value) => { setSubject(value); setOpenKey('type'); }} disabled={!subjectOptions.length}
                disabledText="Pick class and stream first" {...ctl('subject')} />
              <Select label="Notes type" placeholder="Select notes type" options={TYPE_OPTIONS} value={type}
                onChange={setType} align="right" {...ctl('type')} />
            </div>
            <p className="finder__summary">
              {ready ? <><strong>Class {classLevel}</strong> · {stream.name} · {selectedSubject.label} · {selectedType.label}</>
                : 'Choose all four filters to browse notes.'}
            </p>
          </div>
          <div className="finder__action">
            <button type="button" className="btn btn--dark" disabled={!ready} onClick={submit}>
              {ready ? 'View notes →' : 'Select class, stream, subject and type'}
            </button>
          </div>
        </div>
      </Reveal>
    </section>
  );
}

const sampleItems = (subject, type, level) => type === 'full'
  ? [{ title: `${subject} Complete Notes`, chapter: null, sample: true, pdf: '/notes-samples/full-notes.pdf',
    cover: level === '11' && subject === 'Physics' ? '/notes-samples/full-cover.png' : null }]
  : [1, 2, 3].map((chapter) => ({
    title: `${subject} · Chapter ${chapter}`,
    chapter,
    sample: true,
    pdf: '/notes-samples/chapter-notes.pdf',
    cover: level === '11' && subject === 'Physics' && chapter === 1 ? '/notes-samples/chapter-cover.png' : null,
  }));

function NoteCard({ item, level, subject }) {
  const viewUrl = item.sample ? item.pdf : noteOpenUrl(item.id);
  const downloadUrl = item.sample ? item.pdf : noteDownloadUrl(item.id);
  const detail = item.chapter ? `Chapter ${item.chapter}` : 'Full subject';
  const title = item.chapter
    ? `${/^chapter\s*\d+\b/i.test(item.title) ? item.title : `Chapter ${item.chapter}: ${item.title}`}${/notes pdf$/i.test(item.title) ? '' : ' — Notes PDF'}`
    : item.title;
  return (
    <article className="bcard ncard">
      <a className="bcard__plate" href={viewUrl} target="_blank" rel="noopener noreferrer" aria-label={`View ${item.title} PDF`}>
        {item.cover ? <img className="bcard__cover ncard__image" src={item.cover} alt="" loading="lazy" /> : <span className="ncard__cover">
          <span className="ncard__cover-top">PASTPAPER <span>NOTES</span></span>
          <span className="ncard__cover-main"><small>CLASS {level}</small><strong>{subject}</strong><span>{item.title}</span></span>
          <span className="ncard__cover-bottom">{item.sample ? 'SAMPLE PREVIEW' : detail.toUpperCase()}</span>
        </span>}
      </a>
      <div className="bcard__info">
        <h3 className="bcard__title">{title}</h3>
        <p className="bcard__meta">{detail}{item.sample ? ' · sample PDF' : ''}</p>
      </div>
      <div className="bbtn">
        <a className="bbtn__open" href={viewUrl} target="_blank" rel="noopener noreferrer" aria-label={`View ${item.title} PDF`}>
          <span>View</span><span className="bbtn__eye" aria-hidden="true"><EyeIcon width={19} height={19} /></span>
        </a>
        <a className="bbtn__dl" href={downloadUrl} {...(item.sample ? { download: `${slug(item.title)}-sample.pdf` } : {})} aria-label={`Download ${item.title} PDF`} title="Download PDF">
          <DownloadIcon width={18} height={18} />
        </a>
      </div>
    </article>
  );
}

export function NotesResults() {
  const { classLevel, subjectSlug, view } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const levelFromPath = classLevel?.replace(/^class-/, '');
  const baseSelection = noteSelection(levelFromPath, subjectSlug, location.state?.stream || params.get('stream'));
  const selection = baseSelection && { ...baseSelection, type: view === 'full' ? TYPE_OPTIONS[0] : TYPE_OPTIONS[1] };
  const path = selection ? notesPath(selection.level, subjectSlug, selection.type.value) : '/notes';
  useSeo({
    title: selection ? `Class ${selection.level} ${selection.subject} ${selection.type.value === 'full' ? 'Full ' : ''}Notes | Sindh Board (BIEK) Free PDF` : 'Notes | PastPaper',
    description: selection ? `Browse ${selection.type.label.toLowerCase()} PDFs for Sindh Board Class ${selection.level} ${selection.subject}.` : 'Find Class 11 and 12 notes.',
    path,
    noindex: !selection,
  });
  const [notesState, setNotesState] = useState(() => {
    const key = selection ? `${selection.level}/${subjectSlug}/${selection.type.value}` : '';
    return { status: 'ready', items: (notesSnapshot[key] || []).map((note) => ({
      ...note, cover: note.cover ? new URL(note.cover, new URL(API_BASE, typeof window === 'undefined' ? SITE : window.location.origin)).toString() : null,
    })) };
  });
  useEffect(() => {
    if (!params.has('stream')) return;
    navigate(location.pathname, { replace: true, state: { ...location.state, stream: params.get('stream') } });
  }, [location.pathname, location.state, navigate, params]);
  const fetchKey = selection ? `${selection.level}|${selection.stream.id}|${slug(selection.subject)}|${selection.type.value}` : '';
  useEffect(() => {
    if (!selection) return undefined;
    const ctrl = new AbortController();
    setNotesState({ status: 'loading', items: [] });
    fetchNotes({ classLevel: selection.level, stream: selection.stream.id,
      subject: slug(selection.subject), type: selection.type.value, signal: ctrl.signal })
      .then((data) => setNotesState({ status: 'ready', items: data.items }))
      .catch((err) => {
        if (err.name !== 'AbortError') setNotesState(import.meta.env.DEV
          ? { status: 'demo', items: sampleItems(selection.subject, selection.type.value, selection.level) }
          : { status: 'error', items: [] });
      });
    return () => ctrl.abort();
    // The selection is represented by fetchKey; object identity changes with URL params.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fetchKey]);
  if (!selection) return <Navigate to="/notes" replace />;

  const { level, stream, subject, type } = selection;
  const changeType = (value) => {
    navigate(notesPath(level, subjectSlug, value), { state: { stream: stream.id } });
  };
  return (
    <section className="container books notes-results">
      <header className="bhead">
        <Reveal className="notes-results__top">
          <span className="pill-label">Class {level} · {stream.name}</span>
          <Link className="notes-results__change" to="/notes" state={{ classLevel: level, stream: stream.id, subject: slug(subject), type: type.value }}>
            <EditIcon width={16} height={16} /> Change class or stream
          </Link>
        </Reveal>
        <Reveal as="p" className="bhead__eyebrow">Sindh Board</Reveal>
        <Reveal as="h1" delay={80} className={`bhead__title${subject.length > 14 ? ' notes-results__title--long' : ''}`}>
          Class {level} {subject} Notes
        </Reveal>
        <Reveal as="p" delay={200} className="bhead__sub">Downloadable Free Notes PDFs</Reveal>
        <Reveal delay={240}>
          <div className="ctoggle" role="radiogroup" aria-label="Notes type">
            {TYPE_OPTIONS.map((option) => (
              <button key={option.value} type="button" role="radio" aria-checked={type.value === option.value}
                className={`ctoggle__pill${type.value === option.value ? ' is-active' : ''}`}
                onClick={() => changeType(option.value)}>{option.label}</button>
            ))}
          </div>
        </Reveal>
      </header>
      {notesState.status === 'loading' && <p className="notes-results__status">Loading notes…</p>}
      {notesState.status === 'error' && <p className="notes-results__status">Couldn't load notes. Please try again later.</p>}
      {notesState.status === 'ready' && notesState.items.length === 0 && <p className="notes-results__status">No {type.label.toLowerCase()} uploaded for this subject yet.</p>}
      <div className="bgrid">
        {notesState.items.map((item, index) => <Reveal key={item.id || item.title} delay={(index % 3) * 90}><NoteCard item={item} level={level} subject={subject} /></Reveal>)}
      </div>
    </section>
  );
}
