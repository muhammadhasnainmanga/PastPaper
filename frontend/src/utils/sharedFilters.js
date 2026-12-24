import { CLASSES, STREAMS } from '../data/streams.js';

const KEY = 'pastpaper:shared-filters';
const validClass = (value) => CLASSES.some((item) => String(item.value) === String(value));
const validStream = (value) => STREAMS.some((item) => item.id === value);

function readObject(key) {
  try { return JSON.parse(localStorage.getItem(key) || '{}') || {}; }
  catch { return {}; }
}

export function readSharedFilters() {
  const shared = readObject(KEY);
  // Fill either missing field from old page keys for visitors who made choices
  // before this shared key existed.
  const papers = readObject('pastpaper:last');
  const notes = readObject('pastpaper:notes-last');
  const quiz = readObject('pastpaper:quiz-last');
  let booksClass = '';
  try { booksClass = localStorage.getItem('pastpaper:books-class') || ''; } catch { /* storage blocked */ }
  const classLevel = [shared.class, papers.class, notes.class, booksClass, quiz.class]
    .find(validClass);
  const streamId = [shared.stream, papers.stream, notes.stream].find(validStream);
  return { classLevel: classLevel ? String(classLevel) : '', streamId: streamId || '' };
}

export function saveSharedFilters(patch) {
  const current = readSharedFilters();
  const next = {
    classLevel: validClass(patch.classLevel) ? String(patch.classLevel) : current.classLevel,
    streamId: validStream(patch.streamId) ? patch.streamId : current.streamId,
  };
  let hasSharedKey = false;
  try { hasSharedKey = localStorage.getItem(KEY) !== null; } catch { /* storage blocked */ }
  if (hasSharedKey && next.classLevel === current.classLevel && next.streamId === current.streamId) return;
  try { localStorage.setItem(KEY, JSON.stringify({ class: next.classLevel, stream: next.streamId })); }
  catch { /* storage blocked */ }
}
