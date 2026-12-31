# AI Manga & Comic Studio

Starter Next.js untuk mengelola project manga, dilengkapi endpoint server-side untuk AI Story Generator dan AI Image Generator.

## Fitur bawaan
- Autentikasi Supabase (daftar, masuk, keluar).
- Buat, cari, filter, dan hapus project manga.
- API Story Generator menggunakan OpenAI Responses API.
- API Image Generator menggunakan GPT Image.
- API key diproses di server, jangan pernah menaruhnya di kode browser.

## Setup
1. Gunakan Node.js 20+.
2. Jalankan `npm install`.
3. Salin `.env.example` menjadi `.env.local`.
4. Isi `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, dan `OPENAI_API_KEY`.
5. Jalankan SQL `supabase/migrations/001_init.sql` di Supabase SQL Editor.
6. Jalankan `npm run dev` dan buka http://localhost:3000.

## API
- `POST /api/story` menerima `{ "premise": "...", "genre": "Fantasy", "format": "Japanese Manga", "tone": "Cinematic" }`.
- `POST /api/image` menerima `{ "prompt": "...", "style": "Japanese black and white manga", "aspect": "portrait" }`.

Generasi AI membutuhkan API key dan dapat menimbulkan biaya sesuai penggunaan penyedia. Jangan commit `.env.local`.
