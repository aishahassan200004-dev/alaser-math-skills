import { useEffect, useRef, useState } from "react";
import { Btn } from "./Btn";
import { Section, Card } from "./PageHero";

export type Video = { id: string; youtubeId: string; title: string };

export function parseYouTubeId(input: string): string | null {
  const s = input.trim();
  if (/^[\w-]{11}$/.test(s)) return s;
  const m =
    s.match(/(?:youtu\.be\/|v=|embed\/|shorts\/|live\/)([\w-]{11})/) ?? null;
  return m?.[1] ?? null;
}

export function VideoLibrary({
  sectionKey,
  defaults,
  title = "فيديوهات تعليمية",
  subtitle = "أضيفي رابط أي فيديو من يوتيوب، ويمكنك تعديله أو حذفه",
}: {
  sectionKey: string;
  defaults: Video[];
  title?: string;
  subtitle?: string;
}) {
  const storeKey = `mathlab.videos.${sectionKey}`;
  const [videos, setVideos] = useState<Video[]>(defaults);
  const [ready, setReady] = useState(false);
  const [editing, setEditing] = useState<string | null>(null);
  const [url, setUrl] = useState("");
  const [name, setName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const firstRun = useRef(true);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(storeKey);
      if (raw) setVideos(JSON.parse(raw) as Video[]);
    } catch {
      /* ignore */
    }
    setReady(true);
  }, [storeKey]);

  useEffect(() => {
    if (!ready) return;
    if (firstRun.current) {
      firstRun.current = false;
      return;
    }
    localStorage.setItem(storeKey, JSON.stringify(videos));
  }, [videos, ready, storeKey]);

  const reset = () => {
    setEditing(null);
    setUrl("");
    setName("");
    setError(null);
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const yid = parseYouTubeId(url);
    if (!yid) {
      setError("الرجاء إدخال رابط يوتيوب صحيح.");
      return;
    }
    if (!name.trim()) {
      setError("الرجاء كتابة عنوان الفيديو.");
      return;
    }
    const entry: Video = { id: editing ?? `${Date.now()}`, youtubeId: yid, title: name.trim() };
    setVideos((prev) => (editing ? prev.map((v) => (v.id === editing ? entry : v)) : [...prev, entry]));
    reset();
  };

  const inputCls =
    "mt-1 w-full rounded-xl border border-input bg-card px-3 py-2.5 text-sm font-bold outline-none focus:ring-2 focus:ring-ring";

  return (
    <Section title={title} subtitle={subtitle}>
      <Card className="mb-5">
        <form onSubmit={submit} className="grid gap-3 md:grid-cols-[1fr_1fr_auto] md:items-end">
          <label className="text-sm font-bold">
            رابط الفيديو (يوتيوب)
            <input
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://youtu.be/..."
              className={inputCls}
              dir="ltr"
            />
          </label>
          <label className="text-sm font-bold">
            عنوان الفيديو
            <input value={name} onChange={(e) => setName(e.target.value)} className={inputCls} />
          </label>
          <div className="flex gap-2">
            <Btn type="submit">{editing ? "حفظ التعديل" : "إضافة فيديو"}</Btn>
            {editing && (
              <Btn type="button" variant="outline" onClick={reset}>
                إلغاء
              </Btn>
            )}
          </div>
        </form>
        {error && <p className="mt-2 text-sm font-bold text-destructive">{error}</p>}
      </Card>

      <div className="grid gap-5 md:grid-cols-2">
        {videos.length === 0 && (
          <Card className="md:col-span-2 text-center text-sm font-bold text-muted-foreground">
            لا توجد فيديوهات — أضيفي أول فيديو 🎬
          </Card>
        )}
        {videos.map((v) => (
          <Card key={v.id}>
            <div className="aspect-video overflow-hidden rounded-xl bg-muted">
              <iframe
                className="size-full"
                src={`https://www.youtube.com/embed/${v.youtubeId}`}
                title={v.title}
                loading="lazy"
                allowFullScreen
              />
            </div>
            <p className="mt-3 text-sm font-bold">{v.title}</p>
            <div className="mt-3 flex gap-2">
              <Btn
                variant="soft"
                onClick={() => {
                  setEditing(v.id);
                  setUrl(`https://youtu.be/${v.youtubeId}`);
                  setName(v.title);
                  setError(null);
                }}
              >
                تعديل
              </Btn>
              <Btn
                variant="outline"
                onClick={() => setVideos((prev) => prev.filter((x) => x.id !== v.id))}
              >
                حذف
              </Btn>
            </div>
          </Card>
        ))}
      </div>
    </Section>
  );
}
