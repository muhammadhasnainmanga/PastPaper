import { Link, useParams } from 'react-router-dom';
import { useSeo } from '../hooks/useSeo.js';
import { subjectsFor } from '../seo/catalog.js';
import PastPapers from './PastPapers.jsx';
import PaperResults from './PaperResults.jsx';
export function ClassPapers({ level }) { return <PastPapers level={level} />; }
export function SubjectPapers({ level }) {
  const { subjectSlug } = useParams();
  const subject = subjectsFor(level).find((s) => s.slug === subjectSlug);
  return subject ? <PaperResults key={`${level}/${subjectSlug}`} landing={subject} /> : <NotFound />;
}
export function NotFound() {
  useSeo({ title: 'Page not found | PastPaper', description: 'Find Karachi Board past papers for Class 11 and 12.', path: '/404', noindex: true });
  return <section className="container finder-page"><h1>Page not found</h1><Link className="btn btn--dark" to="/papers">Find papers</Link></section>;
}
