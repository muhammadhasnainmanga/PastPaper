# PastPaper (frontend)

React + Vite frontend with a Node.js API.

```bash
npm install
npm run dev     # http://localhost:5173 (and a Network link for your phone)
npm run build
```

The frontend uses `/api` on its current origin by default. In development, Vite
proxies `/api` to `http://localhost:4000`. Set `VITE_PROXY_TARGET` if your local
backend uses another address. For a
separately hosted backend, set `VITE_API_URL` to its origin (or origin ending in
`/api`) when building the frontend. If frontend and backend share an origin, no
frontend API setting is needed.

## Notes uploader

Put notes PDFs in `notes-data/` and titles in `notes-data/notes.json`. Use one filename convention for both classes:

| Kind | PDF filename | Matching optional cover in `notes-data/cover/` |
| --- | --- | --- |
| Full subject | `11_physics_full.pdf` | `11_physics_full_cover.jpg` |
| Chapter 1 | `11_physics_ch01.pdf` | `11_physics_ch01_cover.png` |
| Chapter 12, Class 12 | `12_chemistry_ch12.pdf` | `12_chemistry_ch12_cover.webp` |

Use the subject slug from the past paper filter. Chapters use two or three digits (`ch01` through `ch999`) and chapter numbers must be unique within a class and subject. Add one title for each PDF stem:

```json
{
  "11_physics_full": { "title": "Physics Complete Notes" },
  "11_physics_ch01": { "title": "Physical Quantities and Measurement" }
}
```

From `backend/`, run `npm run upload:notes` to check names, subject/class combinations, PDF signatures, sizes, covers, and changes. It uploads nothing. Run `npm run upload:notes -- --apply` when the dry run is clean. The first apply creates the `notes` table, then uploads files and publishes their database rows. Re-running is safe; unchanged PDFs are identified by SHA-256. Covers are optional and converted to WebP. `npm run verify:storage` also checks notes after upload. The API routes `/api/notes`, `/api/notes/:id/file`, `/api/notes/:id/download`, and `/api/notes/:id/cover` serve the uploaded items.

If the API runs behind a trusted reverse proxy, set `TRUST_PROXY_HOPS` to its hop count so rate limits use the visitor IP. Set `CORS_ORIGIN` to the frontend origin in production.

## Structure
- `src/data/streams.js`  streams, subjects per class, paper counts (swap for an API later)
- `src/styles/global.css`  colour tokens, glass surface, buttons
- `src/components/Background`  grid + floating dots (canvas)
- `src/components/Navbar`, `Hero`, `ClassToggle`, `StreamsSection` (slider + cards), `Footer`
- `src/pages`  Home (done), PastPapers and Developer (placeholders)

Live Site: https://pastpaper.hasnainmanga.dev
