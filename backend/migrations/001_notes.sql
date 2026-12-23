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
  WHERE is_active;
