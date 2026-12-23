const { query } = require('../config/db.js');

async function findBySelection(classLevel, stream, subject, type) {
  try {
    const { rows } = await query(
    `SELECT n.id, n.title, n.class_level, n.chapter_number, n.size_bytes, n.cover_key
       FROM notes n
       JOIN subjects s ON s.id = n.subject_id
       JOIN stream_subjects ss ON ss.subject_id = n.subject_id AND ss.class_level = n.class_level
       JOIN streams st ON st.id = ss.stream_id
      WHERE n.class_level = $1 AND st.slug = $2 AND s.slug = $3 AND n.is_active
        AND ($4 = 'full' AND n.chapter_number = 0 OR $4 = 'chapter' AND n.chapter_number > 0)
      ORDER BY n.chapter_number, n.title`,
    [classLevel, stream, subject, type]
  );
    return rows;
  } catch (err) {
    if (err.code === '42P01') return []; // the first upload has not installed the notes table yet
    throw err;
  }
}

async function findById(id) {
  try {
    const { rows } = await query(
    `SELECT n.id, n.title, n.class_level, n.chapter_number, n.storage_key, n.cover_key, n.size_bytes,
            s.slug AS subject_slug
       FROM notes n JOIN subjects s ON s.id = n.subject_id
      WHERE n.id = $1 AND n.is_active`,
    [id]
  );
    return rows[0] || null;
  } catch (err) {
    if (err.code === '42P01') return null;
    throw err;
  }
}

module.exports = { findBySelection, findById };
