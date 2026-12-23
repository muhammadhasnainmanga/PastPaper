import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import booksSnapshot from '../../data/booksSnapshot.json';
import notesSnapshot from '../../data/notesSnapshot.json';
import { noteSubjects } from '../../seo/resourceRoutes.js';
import './FAQ.css';

const A = ({ to, children }) => <Link to={to}>{children}</Link>;
const bookName = (title) => ({ Computer: 'Computer Science', 'Pak Studies': 'Pakistan Studies',
  'Urdu(Normal)': 'Urdu (Normal)', 'Urdu(Asaan)': 'Urdu (Asaan)' })[title] || title;
const bookList = (level) => (booksSnapshot[level] || []).map(({ title }) => bookName(title)).join(', ');
const noteList = (level) => noteSubjects(level).map(({ slug, name }) => {
  const count = notesSnapshot[`${level}/${slug}/chapter`]?.length || 0;
  return count ? `${name} (${count})` : null;
}).filter(Boolean).join(', ');

const bookQuestions = (level) => [
  [`Class ${level} books Sindh Board PDF — where can I download STBB textbooks free?`, <>PastPaper has free Sindh Textbook Board (STBB) Class {level} textbooks in PDF. Each subject card lets you read the book or download it. See <A to="/books/class-11">Class 11 books</A> and <A to="/books/class-12">Class 12 books</A>.</>],
  ['Are these the new STBB books or old editions?', <>The available PDFs are Sindh Textbook Board books used for Class 11 and 12 study. Check the edition and chapter names inside a PDF against the book issued by your college, especially for Computer Science and Islamiyat. Revise the matching chapters with <A to="/notes">notes</A>.</>],
  [`Which Class ${level} subject books are available?`, <>The current Class {level} catalog lists {bookList(level)}. The cards show each PDF’s file size before download. Choose a book above, or browse <A to={`/books/class-${level === 11 ? 12 : 11}`}>Class {level === 11 ? 12 : 11} books</A>.</>],
  ['Gulzar-e-Urdu and Asaan Urdu — which Urdu book should I download?', <>Use the Urdu book assigned by your college. PastPaper currently lists Normal and Asaan Urdu for Class 11, and Normal Urdu for Class 12. For lesson-wise revision, see the <A to="/notes">Urdu notes</A>.</>],
  ['Can I read a book online without downloading the full PDF?', <>Yes. Select View on a book card to open the PDF in your browser, or use Download to save it for offline study. Some books are large, so the file size on each card can help you plan a mobile download.</>],
  ['Book parhna hai ya notes? Which is better for board exam preparation?', <>Start with the STBB textbook for concepts and definitions, then use <A to="/notes">chapter notes</A> to revise questions. After that, solve <A to="/papers">past papers</A> to practise the board paper format.</>],
  ['Are Sindhi medium and Urdu medium books available?', <>The catalog includes Urdu books for both classes and a Sindhi book for Class 12. Science books are listed separately by subject. Check your college’s assigned book and medium before downloading; see the current <A to="/books/class-12">Class 12 catalog</A>.</>],
  ['Is PastPaper the official Sindh Board website?', <>No. PastPaper is a free student resource and is not affiliated with the board. For official notifications, date sheets and model papers, check the <a href="https://www.biek.edu.pk/">BIEK website</a>.</>],
];

const hubQuestions = {
  '/papers': [
    ['Where can I download Sindh Board Class 11 and 12 past papers for free?', <>PastPaper provides free BIEK (Karachi Board) Class 11 (1st year) and Class 12 (2nd year) past papers in PDF, organized by class, group and subject. Select your class and subject to open or download year-wise papers. Browse <A to="/papers/class-11">Class 11 subjects</A> or <A to="/papers/class-12">Class 12 subjects</A>.</>],
    ['Which groups are covered in these BIEK past papers?', <>PastPaper covers BIEK papers for Pre-Medical, Pre-Engineering and Computer Science groups, including Botany, Zoology, Physics, Chemistry, Maths, Computer Science, English, Urdu, Islamiyat and Pakistan Studies where offered by class. Browse <A to="/papers/class-11">Class 11</A> or <A to="/papers/class-12">Class 12</A>.</>],
    ['Are objective MCQs and subjective papers available separately?', <>PastPaper lists objective (Section A MCQs) and subjective sections separately where files are available for BIEK Class 11 and 12 papers. Practise objective questions in the <A to="/quiz">MCQs section</A>.</>],
    ['How many years of past papers should I solve for BIEK board exams?', <>For BIEK Class 11 or 12, practise up to five available years of your subject to spot recurring topics and paper formats. Revise weak chapters with <A to="/notes">notes</A> and confirm the latest pattern at the <a href="https://www.biek.edu.pk/">official BIEK website</a>.</>],
  ],
  '/books': bookQuestions(11),
  '/notes': [
    ['Class 11 and 12 chapter-wise notes PDF for Sindh Board — kahan se download karun?', <>PastPaper par BIEK (Karachi Board) Class 11 (1st year) aur Class 12 (2nd year) ke chapter-wise notes free PDF mein hain. Har uploaded chapter ki alag file hai: class, stream aur subject select karein, phir View ya Download chun lein. Saath mein <A to="/books/class-11">textbooks</A> aur <A to="/papers">past papers</A> bhi dekh sakte hain.</>],
    ['Do these notes have MCQs with answers, short questions and long questions?', <>Many science chapter PDFs include solved MCQs, short questions and descriptive answers; relevant Physics and Chemistry chapters also include worked numericals. The format varies by subject, so open a chapter PDF to see exactly what it contains. Practise more objective questions in the <A to="/quiz">MCQ quiz</A>.</>],
    ['Is there a full notes PDF for the complete subject, or only chapter-wise?', <>Both views are available. Chapter-wise lists show separate PDFs, while Full Notes shows one combined PDF for a subject when uploaded. For example, <A to="/notes/class-11/physics/full">Class 11 Physics Full Notes</A> covers 14 chapters with an index. Check a subject’s Full Notes tab for current availability.</>],
    ['Are Computer Science and Islamiyat notes from the new Sindh Board book?', <>The Computer Science notes are arranged into six chapters for each class, following the available Sindh Board chapter sequence. Class 11 Islamiyat has four chapter PDFs covering Quran, Hadith and related topics. Compare the chapter names with your college textbook; browse <A to="/books/class-11">Class 11 books</A> alongside the notes.</>],
    ["Which subjects' notes are available for 1st year and 2nd year?", <>Current chapter PDFs for Class 11 (1st year): {noteList(11)}. For Class 12 (2nd year): {noteList(12)}. Counts reflect uploaded files and will change as new chapters are added. Select your class and subject above to open them.</>],
    ['Are Urdu and Islamiyat notes in Urdu?', <>Urdu lesson notes and Class 11 Islamiyat notes include Urdu text. The science and Computer Science notes are available in English. Open a PDF to confirm the language and content before studying; the matching <A to="/books/class-11">textbooks</A> are available separately.</>],
    ['Are these notes enough, or do I also need past papers and guess papers?', <>Use chapter notes for revision, then solve available <A to="/papers">BIEK past papers</A> to see question patterns and practise with the <A to="/quiz">MCQ quiz</A>. PastPaper does not publish guess papers.</>],
    ['Is sign-up or payment needed to download notes?', <>No. PastPaper’s Class 11 and 12 notes are free PDFs with no sign-up or payment. Use View to read a chapter in your browser or Download to save it for offline revision.</>],
  ],
  '/quiz': [
    ['Where can I practise Class 11 and 12 objective MCQs for Sindh Board?', <>PastPaper lets BIEK Class 11 and 12 students practise subject-wise objective MCQs with answer feedback. Choose a class, subject and available question set; browse <A to="/papers">past papers</A> too.</>],
    ['Are these MCQs from actual BIEK past papers?', <>PastPaper organizes Class 11 and 12 BIEK objective MCQ practice by paper set where available. For complete paper PDFs, see <A to="/papers">past papers</A>.</>],
    ['How do MCQs help in board exam preparation?', <>For BIEK Class 11 and 12, subject-wise MCQ practice checks definitions, formulas and concepts and helps build speed. Revise weak areas with <A to="/notes">notes</A>.</>],
    ['Which subjects can I practise MCQs for?', <>PastPaper shows available BIEK Class 11 and 12 MCQ subjects after you select a class. Choose a subject and set to start, then use <A to="/notes">notes</A> for revision.</>],
  ],
};

export default function FAQ() {
  const { pathname } = useLocation();
  const booksClass = pathname.match(/^\/books\/class-(11|12)$/);
  const basePath = /^\/papers\/class-(11|12)$/.test(pathname) ? '/papers'
    : booksClass ? '/books'
      : /^\/quiz\/class-(11|12)\/[a-z-]+$/.test(pathname) ? '/quiz' : pathname;
  const questions = (booksClass ? bookQuestions(Number(booksClass[1])) : hubQuestions[basePath])?.map(([q, a]) => ({ q, a }));
  const [open, setOpen] = useState(-1);
  if (!questions) return null;
  return <section className="container faq" aria-labelledby="faq-title">
    <h2 id="faq-title">FAQs</h2>
    <div className="faq__list">
      {questions.map(({ q, a }, index) => {
        const expanded = open === index;
        const answerId = `faq-answer-${index}`;
        return <div className={`faq__item${expanded ? ' is-open' : ''}`} key={q}>
          <button className="faq__question" type="button" aria-expanded={expanded} aria-controls={answerId}
            onClick={() => setOpen((current) => current === index ? -1 : index)}>
            <span>{q}</span><svg className="faq__chevron" aria-hidden="true" viewBox="0 0 24 24" fill="none"><path d="m6 9 6 6 6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </button>
          <div className="faq__panel" id={answerId} aria-hidden={!expanded}>
            <div className="faq__panel-inner"><div className="faq__answer">{a}</div></div>
          </div>
        </div>;
      })}
    </div>
  </section>;
}
