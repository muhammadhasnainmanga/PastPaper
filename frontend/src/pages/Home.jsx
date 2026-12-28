import { useEffect } from 'react';
import Hero from '../components/Hero/Hero.jsx';
import StreamsSection from '../components/StreamsSection/StreamsSection.jsx';
import { useSeo } from '../hooks/useSeo.js';
import { warmUpApi } from '../api/config.js';
import { SITE } from '../seo/context.js';
import Explore from '../components/Explore/Explore.jsx';
import WhatsAppGuide from '../components/WhatsAppGuide/WhatsAppGuide.jsx';

export default function Home() {
  useEffect(() => { void warmUpApi(); }, []);

  useSeo({
    title: 'Sindh Board Past Papers, Books & MCQs: Class 11 & 12 (BIEK)',
    description: 'Download Sindh Board (BIEK Karachi) Class 11 and 12 past papers by subject and year, free STBB textbooks and MCQ quiz practice.',
    path: '/',
    structuredData: { '@context': 'https://schema.org', '@type': 'WebSite', name: 'PastPaper', url: SITE, description: 'Independent Karachi Board Class 11 and 12 past papers, textbooks and MCQ practice.', inLanguage: 'en' },
  });

  return (
    <>
      <Hero />
      <StreamsSection />
      <Explore />
      <WhatsAppGuide />
    </>
  );
}
