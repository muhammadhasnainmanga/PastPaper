const { pipeline } = require('node:stream/promises');
const HttpError = require('../utils/HttpError.js');
const { parseId } = require('../validators/papers.validator.js');
const repo = require('../repositories/notes.repository.js');
const { getFileStream, getSignedFileUrl } = require('../services/storage.js');

const SLUG = /^[a-z]+(?:-[a-z]+)*$/;
const clean = (value) => value.replace(/[^A-Za-z0-9]+/g, '-').replace(/^-|-$/g, '');
const fileName = (note) => `${clean(note.title)}-Class${note.class_level}-${note.chapter_number ? `Chapter${note.chapter_number}` : 'FullNotes'}.pdf`;

async function list(req, res, next) {
  try {
    const classLevel = Number(req.query.class);
    const { stream, subject, type } = req.query;
    if (![11, 12].includes(classLevel)) throw new HttpError(400, 'class must be 11 or 12');
    if (typeof stream !== 'string' || !SLUG.test(stream)) throw new HttpError(400, 'invalid stream');
    if (typeof subject !== 'string' || !SLUG.test(subject)) throw new HttpError(400, 'invalid subject');
    if (!['full', 'chapter'].includes(type)) throw new HttpError(400, 'type must be full or chapter');
    const rows = await repo.findBySelection(classLevel, stream, subject, type);
    res.setHeader('Cache-Control', 'public, max-age=300, stale-while-revalidate=86400');
    res.json({ items: rows.map((row) => ({
      id: row.id, title: row.title, classLevel: row.class_level, chapter: row.chapter_number || null,
      size: Number(row.size_bytes), cover: row.cover_key ? `/api/notes/${row.id}/cover` : null,
    })) });
  } catch (err) { next(err); }
}

async function sendNote(req, res, next, disposition) {
  try {
    const note = await repo.findById(parseId(req.params.id));
    if (!note) throw new HttpError(404, 'Note not found');
    const url = await getSignedFileUrl(note.storage_key, { disposition, filename: fileName(note) });
    res.setHeader('Cache-Control', 'no-store');
    res.redirect(302, url);
  } catch (err) { next(err); }
}

async function cover(req, res, next) {
  try {
    const note = await repo.findById(parseId(req.params.id));
    if (!note?.cover_key) throw new HttpError(404, 'Cover not found');
    const file = await getFileStream(note.cover_key);
    res.setHeader('Content-Type', 'image/webp');
    if (file.size) res.setHeader('Content-Length', file.size);
    res.setHeader('Cache-Control', 'public, max-age=86400');
    await pipeline(file.stream, res);
  } catch (err) {
    if (err.code === 'ERR_STREAM_PREMATURE_CLOSE') return;
    if (res.headersSent) return res.destroy();
    next(err);
  }
}

module.exports = {
  list, cover,
  open: (req, res, next) => sendNote(req, res, next, 'inline'),
  download: (req, res, next) => sendNote(req, res, next, 'attachment'),
};
