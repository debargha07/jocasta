# Jocasta — AI Text Detection (Phase 1 Frontend)

Jocasta is a React + TypeScript + Tailwind CSS frontend for chunk-level English AI text detection. Phase 1 runs on a deterministic mock adapter so every verdict state, visualization, file validation, and error flow can be tested without a backend.

## Quick Start

### 1. Backend (FastAPI + DeBERTa-v3)

```powershell
cd backend
.\.venv\Scripts\python.exe -m uvicorn app.main:app --host 127.0.0.1 --port 8000
```

### 2. Frontend (Vite + React)

```bash
npm install
npm run dev
```

Open the local URL printed by Vite (typically `http://localhost:5173`). `.env` is configured with `VITE_USE_MOCK=false` and `VITE_API_URL=http://localhost:8000`; set `VITE_USE_MOCK=true` to run without the backend.

Build for production:

```bash
npm run build
```

## Changing `APP_NAME`

The product name is stored in a single constant in `src/lib/constants.ts`:

```ts
export const APP_NAME = 'Jocasta';
```

Updating `APP_NAME` updates the navigation bar, footer, document titles, copy/JSON export headers, and marketing copy across all routes. (Update the static fallback `<title>` in `index.html` if needed for initial pre-hydration load.)

## Switching from Mock to the Real API (Phase 2)

1. Ensure your Phase 2 FastAPI backend exposes `POST /api/analyze` accepting `multipart/form-data` with either `text` or `file` and returning the contract defined in `src/lib/api.ts` and `backend/README.md`.
2. Update `.env` (see `.env.example`):

```env
VITE_USE_MOCK=false
VITE_API_URL=http://127.0.0.1:8000
```

3. Restart `npm run dev` so Vite picks up the environment variables.

## Exposing Your Local PC Backend to Vercel (Cloudflare Tunnel)

Run the one-click demo launcher from `e:\jocasta`:

```powershell
.\start-demo.ps1
```

*(Or double-click `start-demo.bat`.)* It starts the FastAPI v3 backend on `127.0.0.1:8000`, opens a Cloudflare Tunnel, copies your live `https://jocasta-hazel.vercel.app/?api=https://...trycloudflare.com` share link to your clipboard, and opens it in your browser. Press `Ctrl+C` when done to stop both processes cleanly.

To run the tunnel manually instead:

1. Keep the local FastAPI backend running on `127.0.0.1:8000`.
2. Start a free HTTPS tunnel:
   ```powershell
   cloudflared tunnel --url http://127.0.0.1:8000
   ```
3. Either set `VITE_USE_MOCK=false` and `VITE_API_URL=https://<tunnel-subdomain>.trycloudflare.com` in Vercel Environment Variables, **or** open your Vercel URL directly with `?api=https://<tunnel-subdomain>.trycloudflare.com` (session-only override, no redeploy needed).

## Testing All Mock States

- Use the **"Try an example"** row beneath the analyzer for one-click **Likely AI-generated**, **No strong AI signal**, and **Uncertain** scenarios.
- Click **"Mock mode: auto"** in the bottom-right corner of the analyzer card to force any verdict (`likely_ai`, `uncertain`, `no_strong_signal`) or any error code (`too_short`, `unreadable_file`, `unsupported_type`, `too_large`, `server_error`).
- Uploading a `.pdf`/`.docx`/`.txt` whose filename contains `scanned`, `empty`, or `corrupt` triggers `unreadable_file`.

## Hero Artwork Processing

1. The original artwork is preserved at `public/assets/hero-original.png`.
2. A Python script (Pillow + NumPy) cleared the bottom-right `140x140` px corner containing the sparkle watermark.
3. Edge-connected flood filling removed only near-black pixels (`R<=15, G<=15, B<=22`) reachable from the outer borders, leaving interior dark navy (`#000336`) marble panels and radial rays untouched, then removed isolated background dust specks (`<1000 px`) and applied a `2-3px` feathered alpha edge.
4. Transparent padding was trimmed (`1334x1585`), and responsive desktop (`hero.png`, `hero.webp`) and 700 px mobile (`hero-700.png`, `hero-700.webp`) assets were exported.

