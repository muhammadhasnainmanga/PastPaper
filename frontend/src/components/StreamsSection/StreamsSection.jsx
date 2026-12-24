import { useState } from 'react';
import { Link } from 'react-router-dom';
import ClassToggle from '../ClassToggle/ClassToggle.jsx';
import StreamSlider from './StreamSlider.jsx';
import { STREAMS } from '../../data/streams.js';
import './StreamsSection.css';
import Reveal from '../Reveal/Reveal.jsx';
import { readSharedFilters, saveSharedFilters } from '../../utils/sharedFilters.js';

export default function StreamsSection() {
  const [initial] = useState(readSharedFilters);
  const [classLevel, setClassLevel] = useState(Number(initial.classLevel) || 11);
  const onClass = (value) => { setClassLevel(value); saveSharedFilters({ classLevel: value }); };

  return (
    <section className="container streams" id="streams">
      <div className="streams__panel">
        <Reveal as="span" className="pill-label">Streams</Reveal>
        <Reveal as="h2" variant="line" delay={80} className="streams__title">Choose your stream</Reveal>
        <Reveal delay={300}><ClassToggle value={classLevel} onChange={onClass} /></Reveal>

        <StreamSlider streams={STREAMS} classLevel={classLevel} initialStreamId={initial.streamId}
          onStreamChange={(streamId) => saveSharedFilters({ streamId })} />

        <Link to="/papers" className="btn btn--dark">Explore all past papers</Link>
      </div>
    </section>
  );
}
