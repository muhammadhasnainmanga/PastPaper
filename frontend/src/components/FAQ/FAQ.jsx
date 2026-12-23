import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import './FAQ.css';

const A = ({ to, children }) => <Link to={to}>{children}</Link>;

const hubQuestions = {
  '/papers': [
    ['Where can I download Sindh Board Class 11 and 12 past papers for free?', <>PastPaper provides free BIEK (Karachi Board) Class 11 (1st year) and Class 12 (2nd year) past papers in PDF, organized by class, group and subject. Select your class and subject to open or download year-wise papers. Browse <A to="/papers/class-11">Class 11 subjects</A> or <A to="/papers/class-12">Class 12 subjects</A>.</>],
    ['Which groups are covered in these BIEK past papers?', <>PastPaper covers BIEK papers for Pre-Medical, Pre-Engineering and Computer Science groups, including Botany, Zoology, Physics, Chemistry, Maths, Computer Science, English, Urdu, Islamiyat and Pakistan Studies where offered by class. Browse <A to="/papers/class-11">Class 11</A> or <A to="/papers/class-12">Class 12</A>.</>],
    ['Are objective MCQs and subjective papers available separately?', <>PastPaper lists objective (Section A MCQs) and subjective sections separately where files are available for BIEK Class 11 and 12 papers. Practise objective questions in the <A to="/quiz">MCQs section</A>.</>],
    ['How many years of past papers should I solve for BIEK board exams?', <>For BIEK Class 11 or 12, practise up to five available years of your subject to spot recurring topics and paper formats. Revise weak chapters with <A to="/notes">notes</A> and confirm the latest pattern at the <a href="https://www.biek.edu.pk/">official BIEK website</a>.</>],
  ],
  '/books': [
    ['Where can I download Sindh Board Class 11 and 12 books in PDF?', <>PastPaper provides free Sindh Board Class 11 and 12 textbook PDFs by class and subject. Open your subject to read or download an available book, then practise with <A to="/papers">past papers</A>.</>],
    ['Are these the new Sindh Board books or old editions?', <>PastPaper lists Class 11 and 12 Sindh Board book PDFs, but edition details should be checked in each PDF. Compare chapter names with the book issued by your college and use <A to="/notes">notes</A> for revision.</>],
    ["Which subjects' textbooks are available?", <>PastPaper lists Sindh Board Class 11 and 12 books by subject on this page. Check the current class selection for available titles, including science and compulsory subjects, and browse <A to="/notes">notes</A>.</>],
    ['How should I use the textbook with past papers?', <>For BIEK Class 11 or 12 preparation, read a textbook chapter, solve its exercises, then attempt related <A to="/papers">past papers</A>. Use the <A to="/quiz">MCQs quiz</A> to check objective concepts.</>],
  ],
  '/notes': [
    ['Where can I get chapter-wise Class 11 and 12 notes for Sindh Board?', <>PastPaper lets BIEK Class 11 and 12 students find available notes by class, stream, subject and chapter. Select a subject to see its notes, and browse <A to="/books/class-11">books</A> for textbook reading.</>],
    ['What is included in each chapter note?', <>PastPaper shows Class 11 and 12 Sindh Board notes as chapter PDFs or full notes where available. Open a PDF to check its questions and answers, then practise with <A to="/quiz">MCQs</A>.</>],
    ['Are these notes enough for board exam preparation?', <>PastPaper notes can support BIEK Class 11 and 12 revision, alongside year-wise <A to="/papers">past papers</A>. Practise objective questions separately in the <A to="/quiz">MCQs quiz</A>.</>],
    ["Which subjects' notes are available?", <>PastPaper displays available Class 11 and 12 Sindh Board notes after you choose a class, stream and subject. Check the current results for uploaded chapters and use <A to="/books/class-11">books</A> for source material.</>],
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
  const basePath = /^\/papers\/class-(11|12)$/.test(pathname) ? '/papers'
    : /^\/books\/class-(11|12)$/.test(pathname) ? '/books'
      : /^\/quiz\/class-(11|12)\/[a-z-]+$/.test(pathname) ? '/quiz' : pathname;
  const questions = hubQuestions[basePath]?.map(([q, a]) => ({ q, a }));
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
