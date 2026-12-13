import Reveal from '../components/Reveal/Reveal.jsx';
import PaperFinder from '../components/PaperFinder/PaperFinder.jsx';
import { useSeo } from '../hooks/useSeo.js';

export default function PastPapers({ level }) {
  useSeo({
    title: level ? `Class ${level} Karachi Board Past Papers | ${level === 11 ? 'XI / HSC I' : 'XII / HSC II'}` : 'Sindh Board Past Papers: Class 11 & 12 by Subject & Year',
    description: 'Find Karachi Board (BIEK) Class 11 / XI and Class 12 / XII past papers. Choose a subject and year for available objective, subjective and full paper PDFs.',
    path: level ? `/papers/class-${level}` : '/papers',
  });

  return (
    <section className="container finder-page">
      <Reveal className="finder-reveal">
        <PaperFinder key={level || "all"} initialClass={level} />
      </Reveal>
    </section>
  );
}
