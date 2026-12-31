import { useEffect, useMemo, useState } from 'react';
import { Navigate, useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import Select from '../components/Select/Select.jsx';
import { CLASSES, slug, STREAMS } from '../data/streams.js';
import { quizPath } from '../seo/resourceRoutes.js';
import { fetchSubjects, fetchSets } from '../api/quiz.js';
import quizSnapshot from '../data/quizSnapshot.json';
import '../components/PaperFinder/PaperFinder.css';
import { useSeo } from '../hooks/useSeo.js';
import { readSharedFilters, saveSharedFilters } from '../utils/sharedFilters.js';
import { trackLocal } from '../utils/analytics.js';

const CLASS_OPTIONS = CLASSES.map((c) => ({ value: String(c.value), label: c.label }));
const MODE_OPTIONS = [{ value: 'friendly', label: 'Friendly mode' }, { value: 'exam', label: 'Exam mode' }];
const MODE_HINT = {
  friendly: 'Check each answer as you go and see the explanation straight away.',
  exam: 'Answers and explanations are shown only when you finish.',
};
const STORAGE_KEY = 'pastpaper:quiz-last';

const load = () => { try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) || {}; } catch { return {}; } };
const yearsText = (v) => (!v.length ? 'All years' : v.length <= 3 ? v.join(', ') : `${v.length} years`);

export default function Quiz() {
  const { classLevel: classSlug, subjectSlug } = useParams();
  const location = useLocation();
  const [params] = useSearchParams();
  const routeClass = classSlug?.replace(/^class-/, '');
  const routeSubject = [...new Set(STREAMS.flatMap((s) => s.subjects[Number(routeClass)] || []))]
    .find((name) => slug(name) === subjectSlug);
  const subjectPath = routeSubject ? quizPath(routeClass, subjectSlug) : '/quiz';
  useSeo({
    title: routeSubject ? `Class ${routeClass} ${routeSubject} MCQs | Sindh Board (BIEK) Objective Practice` : 'Sindh Board MCQs Class 11 & 12: Objective Quiz Practice',
    description: routeSubject ? `Practice Class ${routeClass} ${routeSubject} objective MCQs by paper year with answer feedback or exam mode.` : 'Practice Sindh Board Class 11 and 12 MCQs from past papers, with instant answers or exam mode.',
    path: subjectPath,
    noindex: Boolean(classSlug && !routeSubject),
  });

  const navigate = useNavigate();
  const [saved] = useState(load);
  const [shared] = useState(readSharedFilters);
  const [classLevel, setClassLevel] = useState(() => routeSubject ? routeClass : String(location.state?.classLevel || shared.classLevel || ''));
  const [subject, setSubject] = useState(() => routeSubject ? subjectSlug
    : (saved.subjectClass === classLevel || saved.class === classLevel) && typeof saved.subject === 'string' ? saved.subject : '');
  const [years, setYears] = useState(() => location.state?.years ||
    ((saved.subjectClass === classLevel || saved.class === classLevel) && saved.subject === subject && Array.isArray(saved.years) ? saved.years : []));
  const [mode, setMode] = useState(() => location.state?.mode || (saved.mode === 'exam' ? 'exam' : 'friendly'));
  const [openKey, setOpenKey] = useState(null);

  const [subjects, setSubjects] = useState(() => ({ key: classLevel, items: quizSnapshot.subjects[classLevel] || [], failed: false }));
  const [sets, setSets] = useState(() => ({ key: classLevel && subject ? `${classLevel}|${subject}` : '',
    items: quizSnapshot.sets[`${classLevel}/${subject}`] || [] }));

  const ctl = (key) => ({
    open: openKey === key,
    onToggle: (next) => setOpenKey((k) => (next ? key : k === key ? null : k)),
  });

  // subjects that have quizzes for this class
  useEffect(() => {
    if (!classLevel) return undefined;
    const ctrl = new AbortController();
    fetchSubjects({ classLevel, signal: ctrl.signal })
      .then((d) => {
        setSubjects({ key: classLevel, items: d.items, failed: false });
        setSubject((s) => (d.items.some((x) => x.slug === s) ? s : ''));
      })
      .catch((err) => { if (err.name !== 'AbortError') setSubjects((current) => current.key === classLevel && current.items.length
        ? current : { key: classLevel, items: [], failed: true }); });
    return () => ctrl.abort();
  }, [classLevel]);

  // the years that have a quiz for this subject
  const setsKey = classLevel && subject ? `${classLevel}|${subject}` : '';
  useEffect(() => {
    if (!setsKey) return undefined;
    const ctrl = new AbortController();
    fetchSets({ classLevel, subject, signal: ctrl.signal })
      .then((d) => {
        setSets({ key: setsKey, items: d.items });
        setYears((y) => y.filter((v) => d.items.some((s) => String(s.year) === v)));
      })
      .catch(() => {});
    return () => ctrl.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [setsKey]);

  useEffect(() => {
    saveSharedFilters({ classLevel });
  }, [classLevel]);

  useEffect(() => {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify({ subjectClass: classLevel, subject, years, mode })); } catch { /* storage blocked */ }
  }, [classLevel, subject, years, mode]);

  const subjectOptions = useMemo(
    () => (subjects.key === classLevel ? subjects.items.map((s) => ({ value: s.slug, label: s.name })) : []),
    [subjects, classLevel]
  );
  const setsReady = Boolean(setsKey) && sets.key === setsKey;
  const yearOptions = useMemo(
    () => (setsReady ? sets.items.map((s) => ({ value: String(s.year), label: `${s.year} · ${s.count} questions` })) : []),
    [sets, setsReady]
  );
  const yearPresets = yearOptions.length > 3 ? [{ label: 'Last 3 years', values: yearOptions.slice(0, 3).map((o) => o.value) }] : [];

  const total = setsReady
    ? sets.items.filter((s) => !years.length || years.includes(String(s.year))).reduce((n, s) => n + s.count, 0)
    : 0;
  const ready = Boolean(classLevel && subject && setsReady && total > 0);
  const subjectName = subjectOptions.find((o) => o.value === subject)?.label;

  const onClass = (v) => {
    saveSharedFilters({ classLevel: v });
    setClassLevel(v);
    setSubject('');
    setYears([]);
    setOpenKey('subject'); // guide the student to the next step
    if (subjectSlug) navigate('/quiz', { state: { classLevel: v, mode } });
  };
  const onSubject = (v) => {
    setSubject(v); setYears([]);
    if (v) navigate(quizPath(classLevel, v), { state: { mode, years: [] } });
    else if (subjectSlug) navigate('/quiz', { state: { classLevel, mode } });
  };

  const start = () => {
    if (!ready) return;
    const qs = new URLSearchParams({ class: classLevel, subject, mode });
    if (years.length) qs.set('years', years.join(','));
    trackLocal({ type: 'quiz_start' });
    navigate(`/quiz/play?${qs.toString()}`);
  };

  const subjectDisabledText = !classLevel ? 'Pick a class first'
    : subjects.failed ? "Couldn't load subjects"
    : subjects.key !== classLevel ? 'Loading subjects…' : 'No quizzes yet';

  const legacyClass = params.get('class');
  const legacySubject = params.get('subject');
  const legacyValid = CLASS_OPTIONS.some((o) => o.value === legacyClass) &&
    [...new Set(STREAMS.flatMap((s) => s.subjects[Number(legacyClass)] || []))].some((name) => slug(name) === legacySubject);
  if (legacyValid && !subjectSlug) return <Navigate to={quizPath(legacyClass, legacySubject)} replace />;
  if (params.has('stream')) return <Navigate to={location.pathname} state={location.state} replace />;
  if (classSlug && !routeSubject) return <Navigate to="/quiz" replace />;

  return (
    <section className="container finder-page">
      <div className="finder-reveal">
        <div className="finder">
          <div className="finder__card glass">
            <h1 className="finder__title">Quiz.</h1>
            <p className="finder__sub">Practice objective questions from past papers.</p>

            <div className="finder__grid">
              <Select label="Class" placeholder="Select class" options={CLASS_OPTIONS}
                value={classLevel} onChange={onClass} {...ctl('class')} />
              <Select label="Subject" placeholder="Select subject" options={subjectOptions}
                value={subject} onChange={onSubject} align="right"
                disabled={!subjectOptions.length} disabledText={subjectDisabledText} {...ctl('subject')} />
              <Select label="Quiz" multiple allLabel="All years" options={yearOptions} presets={yearPresets}
                value={years} onChange={setYears} summarize={yearsText}
                disabled={!setsReady || !yearOptions.length}
                disabledText={!subject ? 'Pick a subject first' : 'Loading quizzes…'} {...ctl('years')} />
              <Select label="Mode" options={MODE_OPTIONS} value={mode} onChange={setMode} align="right" {...ctl('mode')} />
            </div>

            <p className="finder__summary">
              {ready ? (
                <><strong>Class {classLevel}</strong> · {subjectName} · {yearsText(years)} · {mode === 'exam' ? 'Exam' : 'Friendly'} mode</>
              ) : (
                'Choose your class and subject to see the available quizzes.'
              )}
            </p>
            <p className="finder__summary">{MODE_HINT[mode]}</p>
          </div>

          <div className="finder__action">
            <button type="button" className="btn btn--dark" disabled={!ready} onClick={start}>
              {ready ? `Start quiz · ${total} questions →` : 'Select class and subject'}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
