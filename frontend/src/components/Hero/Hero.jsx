import { useState } from 'react';
import { Link } from 'react-router-dom';
import './Hero.css';
import Reveal from '../Reveal/Reveal.jsx';
import { readSharedFilters, saveSharedFilters } from '../../utils/sharedFilters.js';

export default function Hero() {
  const [selectedClass, setSelectedClass] = useState(() => Number(readSharedFilters().classLevel) || 11);
  const chooseClass = (value) => { setSelectedClass(value); saveSharedFilters({ classLevel: value }); };

  return (
    <section className="hero">
      <div className="container hero__inner">
        <div className="hero__content">
          <h1 className="hero__title">
            <Reveal as="span" variant="line">All Your Past Papers.</Reveal>
            <Reveal as="span" variant="line" delay={120}>One Place.</Reveal>
          </h1>
          <Reveal as="p" className="hero__sub" delay={320}>
            Karachi Board (BIEK) past papers for Class 11 and 12, sorted by stream and subject.
          </Reveal>
          <Reveal className="hero__actions" delay={460}>
            <div className="hero__class-actions">
              <div className="hero__class-entry">
                <Link to="/papers/class-11" onClick={() => chooseClass(11)} className={`btn ${selectedClass === 11 ? 'btn--dark' : 'btn--glass'}`}>
                  Class 11 {selectedClass === 11 && <span aria-hidden="true">→</span>}
                </Link>
              </div>
              <Link to="/papers/class-12" onClick={() => chooseClass(12)} className={`btn ${selectedClass === 12 ? 'btn--dark' : 'btn--glass'}`}>
                Class 12 {selectedClass === 12 && <span aria-hidden="true">→</span>}
              </Link>
            </div>
            <a
              className="hero__whatsapp"
              href="https://chat.whatsapp.com/EoGU0YdNfqp1HLDVvdeUxj"
              target="_blank"
              rel="noreferrer"
            >
              Whatsapp Group <span className="hero__whatsapp-arrow" aria-hidden="true">↗</span>
            </a>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
