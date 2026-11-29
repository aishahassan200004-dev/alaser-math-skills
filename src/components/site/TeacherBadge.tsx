import { useEffect, useState } from "react";
import { Check, Pencil, X } from "lucide-react";
import { isSiteEditMode } from "../../lib/editMode";

export const DEFAULT_TEACHER_NAME = "ماويه عتيق البلوي";
const KEY = "mathlab.teacher.name.alaser";
const EVENT = "teacher-name-updated";

function readName(): string {
  try {
    const v = localStorage.getItem(KEY);
    return v && v.trim() ? v : DEFAULT_TEACHER_NAME;
  } catch {
    return DEFAULT_TEACHER_NAME;
  }
}

/** Plain teacher name text that stays in sync with local edits. */
export function TeacherName({ className }: { className?: string }) {
  const [name, setName] = useState(DEFAULT_TEACHER_NAME);

  useEffect(() => {
    setName(readName());
    const sync = () => setName(readName());
    window.addEventListener(EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  return <span className={className}>{name}</span>;
}

/** Badge shown in the home hero; edit button appears only in edit mode. */
export function TeacherBadge() {
  const [name, setName] = useState(DEFAULT_TEACHER_NAME);
  const [canEdit, setCanEdit] = useState(false);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState("");

  useEffect(() => {
    setName(readName());
    setCanEdit(isSiteEditMode());
    const sync = () => setName(readName());
    window.addEventListener(EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  const save = () => {
    const v = draft.trim() || DEFAULT_TEACHER_NAME;
    try {
      localStorage.setItem(KEY, v);
    } catch {
      /* ignore */
    }
    setName(v);
    setEditing(false);
    window.dispatchEvent(new Event(EVENT));
  };

  if (editing) {
    return (
      <span className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1.5">
        <input
          autoFocus
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") save();
            if (e.key === "Escape") setEditing(false);
          }}
          placeholder="اسم المعلمة"
          className="w-44 rounded-lg border border-white/30 bg-white/20 px-2.5 py-1 text-sm font-bold text-inherit placeholder:text-white/60 outline-none focus:ring-2 focus:ring-white/50"
        />
        <button
          type="button"
          onClick={save}
          aria-label="حفظ"
          className="grid size-7 place-items-center rounded-full bg-accent text-accent-foreground"
        >
          <Check className="size-4" />
        </button>
        <button
          type="button"
          onClick={() => setEditing(false)}
          aria-label="إلغاء"
          className="grid size-7 place-items-center rounded-full border border-white/40"
        >
          <X className="size-4" />
        </button>
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-sm font-bold">
      👩‍🏫 المعلمة: {name}
      {canEdit && (
        <button
          type="button"
          aria-label="تعديل اسم المعلمة"
          onClick={() => {
            setDraft(name);
            setEditing(true);
          }}
          className="grid size-6 place-items-center rounded-full bg-white/20 transition-colors hover:bg-white/35"
        >
          <Pencil className="size-3.5" />
        </button>
      )}
    </span>
  );
}
