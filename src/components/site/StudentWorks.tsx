import { useCallback, useEffect, useRef, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Btn } from "./Btn";
import { Section, Card } from "./PageHero";
import { useTeacher } from "../../lib/teacherAuth";

export type Work = {
  id: string;
  student: string;
  title: string;
  note: string;
  feedback?: string | null;
  fileName?: string | null;
  fileType?: string | null;
  filePath?: string | null;
  fileUrl?: string | null;
};

const BUCKET = "student-works";

export function StudentWorks({ sectionKey }: { sectionKey: string }) {
  const [works, setWorks] = useState<Work[]>([]);
  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [editing, setEditing] = useState<string | null>(null);
  const [student, setStudent] = useState("");
  const [title, setTitle] = useState("");
  const [note, setNote] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const { ready: teacherReady, isTeacher } = useTeacher();

  const refresh = useCallback(async () => {
    const { data, error: err } = await supabase
      .from("student_works")
      .select("*")
      .eq("section", sectionKey)
      .order("created_at", { ascending: false });
    if (err) {
      setError("تعذّر تحميل الأعمال، حاولي تحديث الصفحة.");
      setReady(true);
      return;
    }
    const rows = data ?? [];
    const paths = rows.map((r) => r.file_path).filter((p): p is string => !!p);
    const urls = new Map<string, string>();
    if (paths.length) {
      const { data: signed } = await supabase.storage
        .from(BUCKET)
        .createSignedUrls(paths, 60 * 60 * 24 * 7);
      signed?.forEach((s) => {
        if (s.path && s.signedUrl) urls.set(s.path, s.signedUrl);
      });
    }
    setWorks(
      rows.map((r) => ({
        id: r.id,
        student: r.student,
        title: r.title,
        note: r.note ?? "",
        feedback: r.feedback ?? "",
        fileName: r.file_name,
        fileType: r.file_type,
        filePath: r.file_path,
        fileUrl: r.file_path ? (urls.get(r.file_path) ?? null) : null,
      })),
    );
    setError(null);
    setReady(true);
  }, [sectionKey]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const reset = () => {
    setEditing(null);
    setStudent("");
    setTitle("");
    setNote("");
    setFile(null);
    if (fileRef.current) fileRef.current.value = "";
  };

  const pickFile = (f: File | undefined) => {
    if (!f) return;
    if (f.size > 20 * 1024 * 1024) {
      alert("حجم الملف كبير، الرجاء اختيار ملف أقل من ٢٠ ميجابايت.");
      if (fileRef.current) fileRef.current.value = "";
      return;
    }
    setFile(f);
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!student.trim() || !title.trim() || busy) return;
    setBusy(true);
    setError(null);
    try {
      let filePart: {
        file_name?: string;
        file_type?: string;
        file_path?: string;
      } = {};
      if (file) {
        const safe = file.name.replace(/[^\w.\-]+/g, "_");
        const path = `${sectionKey}/${Date.now()}-${safe}`;
        const { error: upErr } = await supabase.storage
          .from(BUCKET)
          .upload(path, file, { contentType: file.type || "application/octet-stream" });
        if (upErr) throw upErr;
        filePart = { file_name: file.name, file_type: file.type, file_path: path };
      }
      if (editing) {
        const { error: err } = await supabase
          .from("student_works")
          .update({
            student: student.trim(),
            title: title.trim(),
            note: note.trim(),
            updated_at: new Date().toISOString(),
            ...filePart,
          })
          .eq("id", editing);
        if (err) throw err;
      } else {
        const { error: err } = await supabase.from("student_works").insert({
          section: sectionKey,
          student: student.trim(),
          title: title.trim(),
          note: note.trim(),
          ...filePart,
        });
        if (err) throw err;
      }
      reset();
      await refresh();
    } catch {
      setError("تعذّر الحفظ، حاولي مرة أخرى.");
    } finally {
      setBusy(false);
    }
  };

  const edit = (w: Work) => {
    setEditing(w.id);
    setStudent(w.student);
    setTitle(w.title);
    setNote(w.note);
    setFile(null);
    if (fileRef.current) fileRef.current.value = "";
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const remove = async (w: Work) => {
    if (!isTeacher) return;
    setBusy(true);
    if (w.filePath) await supabase.storage.from(BUCKET).remove([w.filePath]);
    await supabase.from("student_works").delete().eq("id", w.id);
    await refresh();
    setBusy(false);
  };

  const inputCls =
    "mt-1 w-full rounded-xl border border-input bg-card px-3 py-2.5 text-sm font-bold outline-none focus:ring-2 focus:ring-ring";

  return (
    <Section
      title="📁 أعمال الطالبات"
      subtitle="الطالبات يضفن أعمالهن بحرية — والتصحيح والتعديل والحذف للمعلمة فقط بعد الدخول"
    >
      <div className="grid gap-5 lg:grid-cols-[minmax(0,360px)_1fr]">
        <Card>
          <form onSubmit={submit} className="grid gap-3">
            <label className="text-sm font-bold">
              اسم الطالبة
              <input value={student} onChange={(e) => setStudent(e.target.value)} className={inputCls} />
            </label>
            <label className="text-sm font-bold">
              عنوان العمل
              <input value={title} onChange={(e) => setTitle(e.target.value)} className={inputCls} />
            </label>
            <label className="text-sm font-bold">
              وصف مختصر
              <textarea
                value={note}
                onChange={(e) => setNote(e.target.value)}
                rows={3}
                className={inputCls}
              />
            </label>
            <label className="text-sm font-bold">
              إرفاق ملف (صورة أو PDF)
              <input
                ref={fileRef}
                type="file"
                accept="image/*,.pdf,.doc,.docx"
                onChange={(e) => pickFile(e.target.files?.[0])}
                className="mt-1 w-full rounded-xl border border-input bg-card px-3 py-2 text-xs font-bold file:me-3 file:rounded-lg file:border-0 file:bg-secondary file:px-3 file:py-1.5 file:text-xs file:font-bold"
              />
            </label>
            {file && <p className="text-xs font-bold text-primary">📎 {file.name}</p>}
            {error && <p className="text-xs font-bold text-destructive">{error}</p>}
            <div className="flex gap-2">
              {editing && !isTeacher ? (
                <p className="text-xs font-bold text-destructive">
                  تعديل الأعمال للمعلمة فقط — سجّلي الدخول من «دخول المعلمة» في الأعلى.
                </p>
              ) : (
                <Btn type="submit" disabled={busy}>
                  {busy ? "جارٍ الحفظ..." : editing ? "حفظ التعديل" : "إضافة العمل"}
                </Btn>
              )}
              {editing && isTeacher && (
                <Btn type="button" variant="outline" onClick={reset}>
                  إلغاء
                </Btn>
              )}
            </div>
          </form>
        </Card>

        <div className="grid gap-4 sm:grid-cols-2">
          {!ready && (
            <Card className="sm:col-span-2 text-center text-sm font-bold text-muted-foreground">
              جارٍ تحميل الأعمال...
            </Card>
          )}
          {ready && works.length === 0 && (
            <Card className="sm:col-span-2 text-center text-sm font-bold text-muted-foreground">
              لا توجد أعمال بعد — كوني أول من تضيف عملها ✨
            </Card>
          )}
          {works.map((w) => (
            <Card key={w.id}>
              {w.fileUrl && w.fileType?.startsWith("image/") && (
                <img
                  src={w.fileUrl}
                  alt={w.title}
                  className="mb-3 h-40 w-full rounded-xl object-cover"
                />
              )}
              <h3 className="text-base font-extrabold">{w.title}</h3>
              <p className="text-xs font-bold text-primary">{w.student}</p>
              {w.note && <p className="mt-2 text-sm leading-7 text-muted-foreground">{w.note}</p>}
              {w.feedback && (
                <p className="mt-2 rounded-xl bg-secondary px-3 py-2 text-sm leading-7 font-bold text-primary">
                  ✏️ تصحيح المعلمة: {w.feedback}
                </p>
              )}
              {w.filePath && (
                <button
                  type="button"
                  onClick={() => download(w)}
                  className="mt-3 inline-block text-sm font-bold text-primary underline"
                >
                  ⬇️ تنزيل {w.fileName}
                </button>
              )}
              {isTeacher && (
                <div className="mt-4 flex flex-wrap gap-2">
                  <Btn variant="soft" onClick={() => edit(w)}>
                    تعديل
                  </Btn>
                  <Btn variant="outline" disabled={busy} onClick={() => remove(w)}>
                    حذف
                  </Btn>
                </div>
              )}
              {isTeacher && <TeacherFeedback work={w} onSaved={refresh} />}
              {!teacherReady && (
                <p className="mt-3 text-[11px] font-bold text-muted-foreground">
                  التعديل والحذف والتصحيح متاح للمعلمة بعد تسجيل الدخول.
                </p>
              )}
            </Card>
          ))}
        </div>
      </div>
    </Section>
  );
}

function download(w: Work) {
  if (!w.filePath) return;
  void (async () => {
    const { data, error: err } = await supabase.storage.from(BUCKET).download(w.filePath!);
    if (err || !data) {
      alert("تعذّر تنزيل الملف، حاولي مرة أخرى.");
      return;
    }
    const url = URL.createObjectURL(data);
    const a = document.createElement("a");
    a.href = url;
    a.download = w.fileName ?? "file";
    a.rel = "noopener";
    document.body.appendChild(a);
    a.click();
    setTimeout(() => {
      a.remove();
      URL.revokeObjectURL(url);
    }, 4000);
  })();
}

/** Teacher-only correction box: set or update the correction note on a work. */
function TeacherFeedback({ work, onSaved }: { work: Work; onSaved: () => Promise<void> }) {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState(work.feedback ?? "");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setDraft(work.feedback ?? "");
  }, [work.feedback]);

  const save = async () => {
    if (busy) return;
    setBusy(true);
    const { error } = await supabase
      .from("student_works")
      .update({ feedback: draft.trim(), updated_at: new Date().toISOString() })
      .eq("id", work.id);
    setBusy(false);
    if (error) {
      alert("تعذّر حفظ التصحيح — تأكدي من تسجيل الدخول.");
      return;
    }
    setOpen(false);
    await onSaved();
  };

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="mt-2 inline-block text-sm font-bold text-primary underline"
      >
        ✏️ {work.feedback ? "تعديل التصحيح" : "إضافة تصحيح"}
      </button>
    );
  }

  return (
    <div className="mt-3 grid gap-2 rounded-xl border border-border bg-secondary/40 p-3">
      <textarea
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        rows={2}
        placeholder="اكتبي التصحيح أو الملاحظة للطالبة..."
        className="w-full rounded-lg border border-input bg-card px-3 py-2 text-sm font-bold outline-none focus:ring-2 focus:ring-ring"
      />
      <div className="flex gap-2">
        <Btn variant="soft" disabled={busy} onClick={save}>
          {busy ? "جارٍ الحفظ..." : "حفظ التصحيح"}
        </Btn>
        <Btn variant="outline" onClick={() => setOpen(false)}>
          إلغاء
        </Btn>
      </div>
    </div>
  );
}
