import { createFileRoute, Link, useRouter } from "@tanstack/react-router";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { signOutTeacher, teacherEmailForName, useTeacher } from "../lib/teacherAuth";
import { Btn } from "../components/site/Btn";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "دخول المعلمة | معمل الرياضيات الإلكتروني" },
      {
        name: "description",
        content: "لوحة دخول المعلمة لتصحيح وتعديل أعمال الطالبات في معمل الرياضيات الإلكتروني.",
      },
      { property: "og:title", content: "دخول المعلمة | معمل الرياضيات الإلكتروني" },
      {
        property: "og:description",
        content: "لوحة دخول المعلمة لتصحيح وتعديل أعمال الطالبات.",
      },
    ],
  }),
  component: TeacherLogin,
});

const inputCls =
  "w-full rounded-xl border border-input bg-card px-3 py-2.5 text-sm font-bold outline-none focus:ring-2 focus:ring-ring";

function TeacherLogin() {
  const router = useRouter();
  const { ready, isTeacher } = useTeacher();
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const login = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    setError(null);
    const { error: err } = await supabase.auth.signInWithPassword({
      email: teacherEmailForName(name),
      password,
    });
    setBusy(false);
    if (err) {
      setError("بيانات الدخول غير صحيحة — تأكدي من الاسم وكلمة السر.");
      return;
    }
    await router.navigate({ to: "/" });
  };

  if (ready && isTeacher) {
    return (
      <section className="mx-auto max-w-md px-4 py-20 text-center">
        <div className="surface rounded-3xl p-8">
          <span className="text-4xl">🎓</span>
          <h1 className="mt-3 text-xl font-black">أهلًا المعلمة — أنتِ مسجّلة الدخول</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            يمكنكِ الآن تصحيح وتعديل وحذف أعمال الطالبات من صفحات المعمل.
          </p>
          <div className="mt-6 flex justify-center gap-2">
            <Link
              to="/"
              className="rounded-full bg-primary px-5 py-2.5 text-sm font-extrabold text-primary-foreground"
            >
              العودة للمعمل
            </Link>
            <Btn
              variant="outline"
              onClick={async () => {
                await signOutTeacher();
                await router.navigate({ to: "/" });
              }}
            >
              تسجيل الخروج
            </Btn>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="mx-auto max-w-md px-4 py-16">
      <div className="surface rounded-3xl p-8">
        <span className="text-4xl">🔑</span>
        <h1 className="mt-3 text-2xl font-black">دخول المعلمة</h1>
        <p className="mt-2 text-sm leading-7 text-muted-foreground">
          هذه اللوحة للمعلمة فقط — منها يتم تصحيح وتعديل وحذف أعمال الطالبات.
        </p>
        <form onSubmit={login} className="mt-6 grid gap-4">
          <label className="text-sm font-bold">
            اسم المعلمة
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="مثال: سارة"
              autoComplete="username"
              className={`mt-1 ${inputCls}`}
            />
          </label>
          <label className="text-sm font-bold">
            كلمة السر
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
              className={`mt-1 ${inputCls}`}
            />
          </label>
          {error && <p className="text-xs font-bold text-destructive">{error}</p>}
          <Btn type="submit" disabled={busy}>
            {busy ? "جارٍ الدخول..." : "دخول"}
          </Btn>
        </form>
      </div>
    </section>
  );
}
