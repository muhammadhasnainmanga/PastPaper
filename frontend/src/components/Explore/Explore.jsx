import { Link } from 'react-router-dom';
import { subjectsFor, subjectPath } from '../../seo/catalog.js';
import './Explore.css';

const resources = [
  ['Past Papers', '/papers'], ['Books', '/books/class-11'], ['Notes', '/notes'], ['MCQs / Quiz', '/quiz'],
];
const order = ['botany', 'zoology', 'physics', 'chemistry', 'maths', 'computer-science', 'urdu', 'english', 'islamiyat', 'pakistan-studies'];

export default function Explore() {
  return <section className="container explore" aria-labelledby="explore-title">
    <div className="explore__intro">
      <span className="pill-label">Explore</span>
      <h2 id="explore-title">Explore PastPaper</h2>
      <p>Past papers, books, notes and quizzes for every Class 11 &amp; 12 subject.</p>
    </div>
    <div className="explore__grid">
      {[11, 12].map((level) => <div className="explore__group" key={level}>
        <h3>Class {level} Past Papers</h3>
        <div className="explore__links explore__links--subjects">
          {[...subjectsFor(level)].sort((a, b) => order.indexOf(a.slug) - order.indexOf(b.slug)).map((subject) =>
            <Link key={subject.slug} to={subjectPath(level, subject.slug)}>{subject.name}</Link>)}
        </div>
      </div>)}
      <div className="explore__group">
        <h3>Study Resources</h3>
        <div className="explore__links explore__links--resources">
          {resources.map(([label, path]) => <Link key={path} to={path}>{label}</Link>)}
        </div>
      </div>
    </div>
  </section>;
}
