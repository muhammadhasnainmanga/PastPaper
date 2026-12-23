import { API_BASE } from './config.js';

export async function fetchNotes({ classLevel, stream, subject, type, signal }) {
  const query = new URLSearchParams({ class: classLevel, stream, subject, type });
  const response = await fetch(`${API_BASE}/notes?${query}`, { signal });
  if (!response.ok) throw new Error(`Notes request failed (${response.status})`);
  const data = await response.json();
  return { items: data.items.map((note) => ({
    ...note,
    cover: note.cover ? new URL(note.cover, new URL(API_BASE, window.location.origin)).toString() : null,
  })) };
}

export const noteOpenUrl = (id) => `${API_BASE}/notes/${id}/file`;
export const noteDownloadUrl = (id) => `${API_BASE}/notes/${id}/download`;
