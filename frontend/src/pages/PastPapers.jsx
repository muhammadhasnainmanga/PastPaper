import Reveal from '../components/Reveal/Reveal.jsx';
import PaperFinder from '../components/PaperFinder/PaperFinder.jsx';
import { useSeo } from '../hooks/useSeo.js';
import { Navigate, useLocation, useSearchParams } from 'react-router-dom';
import { subjectsFor } from '../seo/catalog.js';

export default function PastPapers({ level }) {
  const location = useLocation();
  const [params] = useSearchParams();
  useSeo({
    title: level ? `Class ${level} Karachi Board Past Papers | ${level === 11 ? 'XI / HSC I' : 'XII / HSC II'}` : 'Sindh Board Past Papers: Class 11 & 12 by Subject & Year',
    description: 'Find Karachi Board (BIEK) Class 11 / XI and Class 12 / XII past papers. Choose a subject and year for available objective, subjective and full paper PDFs.',
    path: level ? `/papers/class-${level}` : '/papers',
  });

  if (location.search) {
    const selectedLevel = level || Number(params.get('class'));
    const validLevel = [11, 12].includes(selectedLevel);
    const subject = validLevel && subjectsFor(selectedLevel).find((item) => item.slug === params.get('subject'));
    const target = subject ? `/papers/class-${selectedLevel}/${subject.slug}`
      : validLevel ? `/papers/class-${selectedLevel}` : '/papers';
    const years = (params.get('years') || '').split(',').filter(Boolean);
    const search = subject && years.length ? `?years=${encodeURIComponent(years.join(','))}` : '';
    return <Navigate to={`${target}${search}`} replace state={{
      classLevel: validLevel ? String(selectedLevel) : '',
      stream: params.get('stream') || location.state?.stream,
      subject: params.get('subject') || '', years,
    }} />;
  }

  return (
    <section className="container finder-page">
      <Reveal className="finder-reveal">
        <PaperFinder key={level || "all"} initialClass={level} />
      </Reveal>
    </section>
  );
}
