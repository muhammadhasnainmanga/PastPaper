const fs = require('node:fs');
const path = require('node:path');
const { createHash } = require('node:crypto');
require('dotenv').config({ path: path.join(__dirname, '../../.env') });

const sharp = require('sharp');
const { pool, query } = require('../config/db.js');

const apply = process.argv.includes('--apply');
const only = process.argv.find((arg) => arg.startsWith('--only='))?.slice('--only='.length);
const dir = path.join(__dirname, '../../../notes-data');
const coversDir = path.join(dir, 'cover');
const namePattern = /^(11|12)_([a-z]+(?:-[a-z]+)*)_(full|ch(?:0[1-9]|[1-9][0-9]|[1-9][0-9]{2}))\.pdf$/;
const coverPattern = /^(11|12)_([a-z]+(?:-[a-z]+)*)_(full|ch(?:0[1-9]|[1-9][0-9]|[1-9][0-9]{2}))_cover\.(png|jpe?g|webp)$/i;
const maxPdf = 250 * 1024 * 1024;
const maxCover = 10 * 1024 * 1024;
const mb = (bytes) => `${(bytes / 1024 / 1024).toFixed(1)} MB`;
const notesSchema = `
CREATE TABLE IF NOT EXISTS notes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  class_level smallint NOT NULL CHECK (class_level IN (11, 12)),
  subject_id smallint NOT NULL REFERENCES subjects(id),
  chapter_number smallint NOT NULL DEFAULT 0 CHECK (chapter_number BETWEEN 0 AND 999),
  title text NOT NULL CHECK (length(trim(title)) BETWEEN 1 AND 160),
  storage_key text NOT NULL,
  cover_key text,
  size_bytes bigint NOT NULL CHECK (size_bytes > 0),
  sha256 char(64) NOT NULL,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (class_level, subject_id, chapter_number)
);
CREATE INDEX IF NOT EXISTS notes_public_list_idx
  ON notes (class_level, subject_id, chapter_number)
  WHERE is_active;`;

async function sha256(file) {
  const hash = createHash('sha256');
  for await (const chunk of fs.createReadStream(file)) hash.update(chunk);
  return hash.digest('hex');
}

function isPdf(file) {
  const fd = fs.openSync(file, 'r');
  const head = Buffer.alloc(5);
  try { fs.readSync(fd, head, 0, 5, 0); }
  finally { fs.closeSync(fd); }
  return head.toString() === '%PDF-';
}

async function main() {
  if (!fs.existsSync(dir)) throw new Error(`Missing ${dir}. Create it and add notes.json first.`);
  const manifestPath = path.join(dir, 'notes.json');
  if (!fs.existsSync(manifestPath)) throw new Error(`Missing ${manifestPath}`);
  const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
  if (!manifest || Array.isArray(manifest) || typeof manifest !== 'object') throw new Error('notes.json must be an object');

  const { rows: combos } = await query(
    'SELECT s.id, s.slug, sc.class_level FROM subjects s JOIN subject_classes sc ON sc.subject_id = s.id'
  );
  const valid = new Map(combos.map((row) => [`${row.class_level}_${row.slug}`, row.id]));
  let existing = [];
  try {
    ({ rows: existing } = await query('SELECT class_level, subject_id, chapter_number, sha256 FROM notes'));
  } catch (err) {
    if (err.code !== '42P01') throw err; // table is created on the first --apply
  }
  const have = new Map(existing.map((row) => [`${row.class_level}_${row.subject_id}_${row.chapter_number}`, row.sha256]));

  const problems = [];
  const covers = new Map();
  if (fs.existsSync(coversDir)) {
    for (const file of fs.readdirSync(coversDir)) {
      const match = file.match(coverPattern);
      if (!match) { problems.push(`cover/${file}: expected 11_physics_full_cover.jpg or 11_physics_ch01_cover.jpg`); continue; }
      const stem = `${match[1]}_${match[2]}_${match[3]}`;
      if (covers.has(stem)) problems.push(`cover/${file}: duplicate cover for ${stem}`);
      const full = path.join(coversDir, file);
      if (fs.statSync(full).size > maxCover) problems.push(`cover/${file}: cover exceeds ${mb(maxCover)}`);
      covers.set(stem, full);
    }
  }

  const items = [];
  const slots = new Set();
  for (const file of fs.readdirSync(dir).filter((name) => name.toLowerCase().endsWith('.pdf')).sort()) {
    const match = file.match(namePattern);
    if (!match) { problems.push(`${file}: expected 11_physics_full.pdf or 11_physics_ch01.pdf`); continue; }
    const [, classText, subject, slot] = match;
    const stem = file.slice(0, -4);
    const subjectId = valid.get(`${classText}_${subject}`);
    if (!subjectId) { problems.push(`${file}: ${subject} is not a valid Class ${classText} subject`); continue; }
    const chapter = slot === 'full' ? 0 : Number(slot.slice(2));
    if (slot !== 'full' && (chapter < 1 || chapter > 999)) { problems.push(`${file}: chapter must be between 01 and 999`); continue; }
    const slotId = `${classText}_${subjectId}_${chapter}`;
    if (slots.has(slotId)) { problems.push(`${file}: duplicate chapter number for Class ${classText} ${subject}`); continue; }
    slots.add(slotId);
    const meta = manifest[stem];
    if (!meta || typeof meta.title !== 'string' || !meta.title.trim() || meta.title.length > 160) {
      problems.push(`${file}: notes.json needs a title for "${stem}" (1-160 characters)`);
      continue;
    }
    if (chapter && /^chapter\s*\d+\s*$/i.test(meta.title.trim())) {
      problems.push(`${file}: notes.json title must include the chapter name, not just its number`);
      continue;
    }
    const full = path.join(dir, file);
    const size = fs.statSync(full).size;
    if (!size || !isPdf(full)) { problems.push(`${file}: not a PDF`); continue; }
    if (size > maxPdf) { problems.push(`${file}: ${mb(size)} exceeds ${mb(maxPdf)}`); continue; }
    const hash = await sha256(full);
    const key = `notes/${classText}/${subject}/${slot}.pdf`;
    const coverKey = covers.has(stem) ? `notes/${classText}/${subject}/${slot}.webp` : null;
    const previous = have.get(slotId);
    items.push({ file, full, classLevel: Number(classText), subjectId, chapter, title: meta.title.trim(),
      size, hash, key, coverKey, coverPath: covers.get(stem), status: previous === undefined ? 'new' : previous === hash ? 'unchanged' : 'changed' });
  }
  for (const stem of Object.keys(manifest)) {
    if (!items.some((item) => item.file === `${stem}.pdf`)) problems.push(`notes.json: "${stem}" has no valid matching PDF`);
  }
  for (const stem of covers.keys()) {
    if (!items.some((item) => item.file === `${stem}.pdf`)) problems.push(`cover for ${stem} has no valid matching PDF`);
  }
  if (only && !items.some((item) => item.file === `${only}.pdf`)) problems.push(`--only=${only}: no matching PDF`);

  console.log(`\n${apply ? 'UPLOAD' : 'DRY RUN'}: ${dir}\n`);
  for (const item of items) console.log(`${{ new: '+', changed: '~', unchanged: '=' }[item.status]} ${item.key}  ${mb(item.size)}  ${item.status}  cover: ${item.coverPath ? 'yes' : 'no'}  "${item.title}"`);
  if (problems.length) { console.log('\nPROBLEMS:'); problems.forEach((p) => console.log(`  ! ${p}`)); }
  console.log(`\n${items.length} notes, ${problems.length} problems.`);
  if (!apply) { console.log('Nothing uploaded. Add --apply when ready.'); return problems.length ? 1 : 0; }
  if (problems.length) { console.log('Fix the problems first. Nothing uploaded.'); return 1; }

  // Only --apply changes the database or bucket. Schema creation is safe to repeat.
  await query(notesSchema);
  const { uploadLarge, uploadFile, fileExists } = require('../services/storage.js');
  const upsert = `INSERT INTO notes (class_level, subject_id, chapter_number, title, storage_key, cover_key, size_bytes, sha256)
    VALUES ($1,$2,$3,$4,$5,$6,$7,$8)
    ON CONFLICT (class_level, subject_id, chapter_number)
    DO UPDATE SET title = EXCLUDED.title, storage_key = EXCLUDED.storage_key,
      cover_key = COALESCE(EXCLUDED.cover_key, notes.cover_key), size_bytes = EXCLUDED.size_bytes,
      sha256 = EXCLUDED.sha256, is_active = true, updated_at = now()
    RETURNING (xmax = 0) AS inserted`;
  const done = { added: 0, updated: 0, failed: 0 };
  for (const item of (only ? items.filter((candidate) => candidate.file === `${only}.pdf`) : items)) {
    try {
      if (item.status !== 'unchanged' || !(await fileExists(item.key))) await uploadLarge(item.key, item.full);
      if (item.coverPath) {
        const buf = await sharp(item.coverPath, { limitInputPixels: 40_000_000 }).rotate()
          .resize({ width: 600, withoutEnlargement: true }).webp({ quality: 80 }).toBuffer();
        await uploadFile(item.coverKey, buf, 'image/webp');
      }
      const { rows } = await query(upsert, [item.classLevel, item.subjectId, item.chapter, item.title,
        item.key, item.coverKey, item.size, item.hash]);
      if (rows[0].inserted) done.added += 1; else done.updated += 1;
      console.log(`  done ${item.key}`);
    } catch (err) {
      done.failed += 1;
      console.error(`  FAILED ${item.key}: ${err.message}`);
    }
  }
  console.log(`\nAdded ${done.added}, updated ${done.updated}, failed ${done.failed}.`);
  return done.failed ? 1 : 0;
}

main().then((code) => { process.exitCode = code; })
  .catch((err) => { console.error('Script error:', err.message); process.exitCode = 1; })
  .finally(() => pool.end());
