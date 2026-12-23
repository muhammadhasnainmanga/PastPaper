// Copy the supplied notes into the uploader's stable naming scheme without
// changing the originals. Run from backend/: node src/scripts/stage-notes.js.
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');

const sourceRoot = process.argv[2] || path.resolve(__dirname, '../../../..');
const targetRoot = path.resolve(__dirname, '../../../notes-data');
const coverRoot = path.join(targetRoot, 'cover');
const manifestPath = path.join(targetRoot, 'notes.json');
const subjectName = (slug) => slug.split('-').map((part) => part[0].toUpperCase() + part.slice(1)).join(' ')
  .replace('Pakistan Studies', 'Pakistan Studies').replace('Computer Science', 'Computer Science');
const titleFromSlug = (value) => value.split('-').map((part) => {
  if (['and', 'of', 'the', 'to', 'in', 'a', 'an', 'on', 'for'].includes(part)) return part;
  if (part === 'dna') return 'DNA';
  if (part === 'hci') return 'HCI';
  return part[0].toUpperCase() + part.slice(1);
}).join(' ').replace(/^./, (c) => c.toUpperCase()).replace(/\bDont\b/g, "Don't");
const sha = (file) => crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');
function copyOnce(source, destination) {
  if (fs.existsSync(destination)) {
    if (sha(source) !== sha(destination)) throw new Error(`Different file already staged: ${destination}`);
    return;
  }
  fs.copyFileSync(source, destination, fs.constants.COPYFILE_EXCL);
}
function files(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    return entry.isDirectory() ? files(full) : [full];
  });
}
const manifest = fs.existsSync(manifestPath) ? JSON.parse(fs.readFileSync(manifestPath, 'utf8')) : {};
const slots = new Set();
const stats = { chapter: 0, full: 0, skippedDuplicateFull: 0, missingFullPdf: [] };
fs.mkdirSync(coverRoot, { recursive: true });

function add(level, subject, chapter, title, source) {
  const slot = chapter === 0 ? 'full' : `ch${String(chapter).padStart(2, '0')}`;
  const stem = `${level}_${subject}_${slot}`;
  if (slots.has(stem)) throw new Error(`Duplicate note slot: ${stem}`);
  slots.add(stem);
  const cover = path.join(path.dirname(source), `${path.parse(source).name}-frontpage.png`);
  if (!fs.existsSync(cover)) throw new Error(`Missing front image: ${source}`);
  copyOnce(source, path.join(targetRoot, `${stem}.pdf`));
  copyOnce(cover, path.join(coverRoot, `${stem}_cover.png`));
  manifest[stem] = { title };
  stats[chapter === 0 ? 'full' : 'chapter'] += 1;
}

for (const level of [11, 12]) {
  const dir = path.join(sourceRoot, `class${level} notes`);
  for (const source of files(dir).filter((file) => file.toLowerCase().endsWith('.pdf'))) {
    const name = path.basename(source);
    if (/^00-FULL-BOOK-/i.test(name)) { stats.skippedDuplicateFull += 1; continue; }
    const subject = path.basename(path.dirname(source));
    let chapter;
    let label;
    const numbered = name.match(new RegExp(`^class-${level}-${subject}-(?:chapter-|ch)(\\d+)-(.+)\\.pdf$`, 'i'));
    const urdu = subject === 'urdu' && name.match(/^(\d{2})-(.+)\.pdf$/i);
    if (numbered) {
      chapter = Number(numbered[1]); label = titleFromSlug(numbered[2]);
    } else if (urdu) {
      chapter = Number(urdu[1]); label = titleFromSlug(urdu[2]);
    } else if (subject === 'english') {
      const prefix = `class-${level}-english-`;
      if (!name.startsWith(prefix)) throw new Error(`Unrecognized English file: ${name}`);
      const part = name.slice(prefix.length, -4);
      const unit = part.match(/^unit-(\d+)-(.+)$/);
      const poem = part.match(/^(?:poem|poetry)-(\d+)-(.+)$/);
      if (unit) { chapter = Number(unit[1]); label = `Unit ${Number(unit[1])}: ${titleFromSlug(unit[2])}`; }
      else if (poem) {
        chapter = Number(poem[1]) + (level === 11 ? 11 : 7);
        label = `Poem ${Number(poem[1])}: ${titleFromSlug(poem[2])}`;
      } else if (level === 11 && part.startsWith('poetry-introduction-')) {
        chapter = 11; label = `Poetry Introduction: ${titleFromSlug(part.slice('poetry-introduction-'.length))}`;
      } else if (level === 11 && part.startsWith('play-')) {
        chapter = 19; label = `Play: ${titleFromSlug(part.slice(5))}`;
      } else if (level === 12 && part.startsWith('novel-')) {
        chapter = 15; label = `Novel: ${titleFromSlug(part.slice(6))}`;
      } else throw new Error(`Unrecognized English file: ${name}`);
    } else throw new Error(`Unrecognized chapter file: ${name}`);
    if (!Number.isInteger(chapter) || chapter < 1) throw new Error(`Invalid chapter number: ${name}`);
    add(level, subject, chapter, label, source);
  }
}
const fullDir = path.join(sourceRoot, 'combined');
for (const source of files(fullDir).filter((file) => file.toLowerCase().endsWith('.pdf'))) {
  const name = path.basename(source);
  const match = name.match(/^class-(11|12)-(.+)-full-notes\.pdf$/i);
  if (!match) throw new Error(`Unrecognized full note file: ${name}`);
  const title = match[1] === '12' && match[2] === 'maths'
    ? 'Maths Full Notes (Chapters 2–12)'
    : `${subjectName(match[2])} Complete Notes`;
  add(Number(match[1]), match[2], 0, title, source);
}
for (const cover of files(fullDir).filter((file) => /-full-notes-frontpage\.png$/i.test(file))) {
  const pdf = cover.replace(/-frontpage\.png$/i, '.pdf');
  if (!fs.existsSync(pdf)) stats.missingFullPdf.push(path.basename(pdf));
}
fs.writeFileSync(manifestPath, `${JSON.stringify(Object.fromEntries(Object.entries(manifest).sort(([a], [b]) => a.localeCompare(b))), null, 2)}\n`);
console.log(JSON.stringify(stats, null, 2));
