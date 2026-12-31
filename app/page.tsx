"use client";
import { FormEvent, useCallback, useEffect, useState } from "react";
import type { Session } from "@supabase/supabase-js";
import { supabase } from "@/lib/supabase";

const GENRES = ["Action","Adventure","Fantasy","Dark Fantasy","Romance","Comedy","Horror","Mystery","Thriller","Drama","Sci-Fi","Martial Arts","Isekai","Supernatural","School Life","Historical","Psychological"];
const FORMATS = ["Japanese Manga","Korean Manhwa","Chinese Manhua","Webtoon","Western Comic","Anime Comic","Black and White Manga","Full Color Comic"];
type Project = { id: string; title: string; description: string; genre: string; format: string };

export default function Page() {
  const [session, setSession] = useState<Session | null>(null);
  const [msg, setMsg] = useState("");
  const [items, setItems] = useState<Project[]>([]);
  const [q, setQ] = useState("");
  const [genre, setGenre] = useState("");

  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getSession().then(({ data }) => setSession(data.session));
    const { data } = supabase.auth.onAuthStateChange((_e, s) => setSession(s));
    return () => data.subscription.unsubscribe();
  }, []);

  const load = useCallback(async () => {
    const { data, error } = await supabase!.from("projects").select("*").order("updated_at", { ascending: false });
    if (error) setMsg(error.message); else setItems(data);
  }, []);
  useEffect(() => { if (session) load(); else setItems([]); }, [session, load]);

  if (!supabase) return <main className="p-8">Supabase belum dikonfigurasi. Salin .env.example menjadi .env.local, isi nilainya, lalu jalankan ulang.</main>;

  async function auth(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const cred = { email: String(f.get("email")), password: String(f.get("password")) };
    const signup = (e.nativeEvent as SubmitEvent).submitter?.getAttribute("value") === "signup";
    const { error } = signup ? await supabase!.auth.signUp(cred) : await supabase!.auth.signInWithPassword(cred);
    setMsg(error ? error.message : signup ? "Akun dibuat. Cek email jika konfirmasi aktif." : "");
  }

  async function create(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const { error } = await supabase!.from("projects").insert(Object.fromEntries(new FormData(form)));
    if (error) return setMsg(error.message);
    form.reset(); setMsg("Project disimpan."); load();
  }

  async function remove(p: Project) {
    if (!window.confirm(`Hapus "${p.title}"?`)) return;
    const { error } = await supabase!.from("projects").delete().eq("id", p.id);
    if (error) setMsg(error.message); else load();
  }

  if (!session) return (
    <main className="mx-auto max-w-sm p-6 pt-24">
      <h1 className="mb-6 text-3xl font-bold">AI Manga & Comic Studio</h1>
      <form onSubmit={auth} className="space-y-3">
        <input className="field" name="email" type="email" placeholder="Email" required />
        <input className="field" name="password" type="password" placeholder="Password (min. 6)" minLength={6} required />
        <button className="btn w-full" value="login">Masuk</button>
        <button className="w-full p-2 underline" value="signup">Daftar akun baru</button>
      </form>
      <p role="status" className="mt-3 text-amber-300">{msg}</p>
    </main>
  );

  const shown = items.filter(p => p.title.toLowerCase().includes(q.toLowerCase()) && (!genre || p.genre === genre));
  return (
    <main className="mx-auto max-w-5xl p-5">
      <header className="mb-6 flex flex-wrap justify-between gap-3">
        <h1 className="text-2xl font-bold">Project saya ({items.length})</h1>
        <button className="underline" onClick={() => supabase!.auth.signOut()}>Keluar</button>
      </header>
      <p role="status" className="mb-3 text-amber-300">{msg}</p>
      <div className="grid gap-8 md:grid-cols-[18rem_1fr]">
        <form onSubmit={create} className="space-y-3">
          <input className="field" name="title" placeholder="Judul manga" maxLength={120} required />
          <textarea className="field" name="description" placeholder="Deskripsi" />
          <select className="field" name="genre" aria-label="Genre">{GENRES.map(g => <option key={g}>{g}</option>)}</select>
          <select className="field" name="format" aria-label="Jenis karya">{FORMATS.map(g => <option key={g}>{g}</option>)}</select>
          <button className="btn w-full">Buat project</button>
        </form>
        <section>
          <div className="mb-4 flex gap-2">
            <input className="field" placeholder="Cari judul" value={q} onChange={e => setQ(e.target.value)} />
            <select className="field" aria-label="Filter genre" value={genre} onChange={e => setGenre(e.target.value)}>
              <option value="">Semua genre</option>{GENRES.map(g => <option key={g}>{g}</option>)}
            </select>
          </div>
          {!shown.length && <p>Belum ada project yang cocok.</p>}
          <ul className="divide-y divide-white/10">{shown.map(p => (
            <li key={p.id} className="flex justify-between gap-4 py-4">
              <div><h2 className="font-semibold">{p.title}</h2><p className="text-sm text-gray-400">{p.genre}, {p.format}</p><p className="text-sm">{p.description}</p></div>
              <button className="text-red-300" onClick={() => remove(p)}>Hapus</button>
            </li>))}
          </ul>
        </section>
      </div>
    </main>
  );
}
