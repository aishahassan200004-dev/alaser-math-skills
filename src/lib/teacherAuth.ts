import { useEffect, useSyncExternalStore } from "react";
import { supabase } from "@/integrations/supabase/client";

/**
 * Teacher sign-in state, shared across the whole app.
 * Security note: this hook only hides/shows UI. The real enforcement is
 * Row-Level Security on the backend (edit/delete/feedback require the
 * teacher role), so spoofing the client state grants nothing.
 */

type TeacherState = { ready: boolean; isTeacher: boolean };

let state: TeacherState = { ready: false, isTeacher: false };
const listeners = new Set<() => void>();
let subscribed = false;

function emit() {
  listeners.forEach((l) => l());
}

async function recheck() {
  const { data } = await supabase.auth.getUser();
  if (!data.user) {
    state = { ready: true, isTeacher: false };
    emit();
    return;
  }
  const roles = await supabase
    .from("user_roles")
    .select("role")
    .eq("user_id", data.user.id)
    .eq("role", "teacher")
    .maybeSingle();
  state = { ready: true, isTeacher: !!roles.data };
  emit();
}

function ensureSubscribed() {
  if (subscribed || typeof window === "undefined") return;
  subscribed = true;
  supabase.auth.onAuthStateChange((event) => {
    if (event === "SIGNED_IN" || event === "SIGNED_OUT" || event === "USER_UPDATED") {
      void recheck();
    }
  });
  void recheck();
}

export function useTeacher(): TeacherState {
  useEffect(() => {
    ensureSubscribed();
  }, []);
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    () => state,
    () => state,
  );
}

export async function signOutTeacher() {
  await supabase.auth.signOut();
  state = { ready: true, isTeacher: false };
  emit();
}

/** Arabic → Latin transliteration so the login name maps to the account email. */
const AR_TO_LATIN: Record<string, string> = {
  ا: "a", أ: "a", إ: "a", آ: "a", ٱ: "a",
  ب: "b", ت: "t", ث: "th", ج: "j", ح: "h", خ: "kh",
  د: "d", ذ: "dh", ر: "r", ز: "z", س: "s", ش: "sh",
  ص: "s", ض: "d", ط: "t", ظ: "z", ع: "a", غ: "gh",
  ف: "f", ق: "q", ك: "k", ل: "l", م: "m", ن: "n",
  ه: "h", ة: "a", و: "w", ي: "y", ى: "a", ء: "", ؤ: "", ئ: "",
};

/**
 * Deterministic synthetic email for the teacher's chosen login name,
 * e.g. «سارة» → sara@app.local. The real credential is the password.
 */
export function teacherEmailForName(name: string): string {
  let n = name.trim();
  n = n.replace(/^(ال)?معلمة\s*/, ""); // «المعلمة سارة» → «سارة»
  let slug = "";
  for (const ch of n) {
    if (AR_TO_LATIN[ch] !== undefined) slug += AR_TO_LATIN[ch];
    else if (/[a-zA-Z0-9]/.test(ch)) slug += ch.toLowerCase();
  }
  slug = slug || "teacher";
  return `${slug}@app.local`;
}
