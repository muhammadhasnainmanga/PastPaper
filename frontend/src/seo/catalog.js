import catalog from '../data/paperCatalog.json';
export { catalog };
export const classPath = (level) => `/papers/class-${level}`;
export const subjectPath = (level, subject) => `${classPath(level)}/${subject}`;
export const classNames = (level) => Number(level) === 11
  ? 'Class 11, XI, 1st year and HSC Part I'
  : 'Class 12, XII, 2nd year and HSC Part II';
export const subjectsFor = (level) => catalog.subjects.filter((s) => s.classLevel === Number(level));
export const subjectYears = (subject) => [...new Set(subject.papers.map((paper) => paper.year))].sort((a, b) => a - b);
