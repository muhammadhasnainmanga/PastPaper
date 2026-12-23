import { STREAMS, slug } from '../data/streams.js';

export const noteSubjects = (level) => [...new Map(STREAMS.flatMap((stream) =>
  stream.subjects[level].map((name) => [slug(name), name]))).entries()]
  .map(([subjectSlug, name]) => ({ slug: subjectSlug, name }));

export const noteSelection = (level, subjectSlug, preferredStream) => {
  if (![11, 12].includes(Number(level))) return null;
  const subject = noteSubjects(Number(level)).find((item) => item.slug === subjectSlug);
  if (!subject) return null;
  const streams = STREAMS.filter((item) => item.subjects[Number(level)].some((name) => slug(name) === subjectSlug));
  return { level: String(level), subject: subject.name,
    stream: streams.find((item) => item.id === preferredStream) || streams[0] };
};

export const notesPath = (level, subject, type = 'chapter') =>
  `/notes/class-${level}/${subject}${type === 'full' ? '/full' : ''}`;
export const booksPath = (level) => `/books/class-${level}`;
export const quizPath = (level, subject) => `/quiz/class-${level}/${subject}`;
