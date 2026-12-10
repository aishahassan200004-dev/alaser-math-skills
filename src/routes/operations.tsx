import { recordAttempt } from "../lib/demoResults";
import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { useClientRandom } from "../lib/useClientRandom";
import { PageHero, Section, Card } from "../components/site/PageHero";
import { Btn } from "../components/site/Btn";

export const Route = createFileRoute("/operations")({
  head: () => ({
    meta: [
      { title: "العمليات الحسابية | معمل الرياضيات" },
      {
        name: "description",
        content: "تمارين ومسابقات في الجمع والطرح والضرب والقسمة مع مستويات وتصحيح فوري.",
      },
      { property: "og:title", content: "العمليات الحسابية" },
      { property: "og:description", content: "تمارين ومسابقة سرعة في العمليات الأربع." },
    ],
  }),
  component: OperationsPage,
});

type Op = "+" | "-" | "×" | "÷";

function makeQuestion(ops: Op[], level: number) {
  const op = ops[Math.floor(Math.random() * ops.length)] ?? "+";
  const max = level === 1 ? 10 : level === 2 ? 25 : 99;
  let a = Math.floor(Math.random() * max) + 1;
  let b = Math.floor(Math.random() * max) + 1;
  if (op === "-" && b > a) [a, b] = [b, a];
  if (op === "×") {
    a = Math.floor(Math.random() * (level === 1 ? 5 : level === 2 ? 10 : 12)) + 1;
    b = Math.floor(Math.random() * (level === 1 ? 5 : level === 2 ? 10 : 12)) + 1;
  }
  if (op === "÷") {
    b = Math.floor(Math.random() * (level === 1 ? 5 : 9)) + 1;
    const q = Math.floor(Math.random() * (level === 1 ? 5 : 10)) + 1;
    a = b * q;
  }
  const answer = op === "+" ? a + b : op === "-" ? a - b : op === "×" ? a * b : a / b;
  return { a, b, op, answer };
}

function Practice() {
  const [ops, setOps] = useState<Op[]>(["+", "-"]);
  const [level, setLevel] = useState(1);
  const [q, setQ] = useClientRandom(() => makeQuestion(["+", "-"], 1), {
    a: 4,
    b: 3,
    op: "+" as Op,
    answer: 7,
  });
  const [val, setVal] = useState("");
  const [feedback, setFeedback] = useState<string | null>(null);
  const [stats, setStats] = useState({ right: 0, total: 0, streak: 0 });
  const inputRef = useRef<HTMLInputElement>(null);

  const toggleOp = (op: Op) => {
    setOps((prev) => {
      const next = prev.includes(op) ? prev.filter((o) => o !== op) : [...prev, op];
      return next.length ? next : prev;
    });
  };

  const next = () => {
    setQ(makeQuestion(ops, level));
    setVal("");
    setFeedback(null);
    inputRef.current?.focus();
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (val.trim() === "" || feedback) return;
    const correct = Number(val) === q.answer;
    recordAttempt("العمليات الحسابية – التدريب", correct, `${q.a} ${q.op} ${q.b} = ؟`, val, String(q.answer));
    setStats((s) => ({
      right: s.right + (correct ? 1 : 0),
      total: s.total + 1,
      streak: correct ? s.streak + 1 : 0,
    }));
    setFeedback(correct ? "✅ ممتاز! إجابة صحيحة" : `❌ الإجابة الصحيحة هي ${q.answer}`);
    setTimeout(next, correct ? 700 : 1500);
  };

  return (
    <Card>
      <h3 className="text-lg font-extrabold">🧠 تمرين العمليات</h3>
      <div className="mt-4 flex flex-wrap items-center gap-2">
        {(["+", "-", "×", "÷"] as Op[]).map((op) => (
          <button
            key={op}
            onClick={() => toggleOp(op)}
            className={`size-10 rounded-xl text-lg font-black transition-colors ${
              ops.includes(op) ? "bg-primary text-primary-foreground" : "bg-secondary"
            }`}
          >
            {op}
          </button>
        ))}
        <span className="mx-2 text-sm font-bold text-muted-foreground">المستوى:</span>
        {[1, 2, 3].map((l) => (
          <button
            key={l}
            onClick={() => setLevel(l)}
            className={`rounded-xl px-3 py-2 text-sm font-bold transition-colors ${
              level === l ? "bg-accent text-accent-foreground" : "bg-secondary"
            }`}
          >
            {l === 1 ? "سهل" : l === 2 ? "متوسط" : "متقدم"}
          </button>
        ))}
      </div>

      <div className="mt-6 rounded-2xl bg-secondary p-6 text-center">
        <p className="text-4xl font-black tabular-nums">
          {q.a} {q.op} {q.b} =
        </p>
        <form onSubmit={submit} className="mt-4 flex justify-center gap-2">
          <input
            ref={inputRef}
            value={val}
            onChange={(e) => setVal(e.target.value)}
            inputMode="numeric"
            className="w-32 rounded-xl border border-input bg-card px-4 py-2.5 text-center text-xl font-bold outline-none focus:ring-2 focus:ring-ring"
            placeholder="؟"
            aria-label="إجابتك"
          />
          <Btn type="submit">تحقّق</Btn>
        </form>
        <p className="mt-3 min-h-6 text-sm font-bold">{feedback}</p>
      </div>

      <div className="mt-4 grid grid-cols-3 gap-3 text-center">
        {[
          ["الصحيحة", stats.right],
          ["المحاولات", stats.total],
          ["المتتالية 🔥", stats.streak],
        ].map(([l, v]) => (
          <div key={l as string} className="rounded-xl bg-muted p-3">
            <p className="text-xl font-black tabular-nums text-primary">{v}</p>
            <p className="text-xs font-bold text-muted-foreground">{l}</p>
          </div>
        ))}
      </div>
    </Card>
  );
}

function SpeedRace() {
  const [running, setRunning] = useState(false);
  const [time, setTime] = useState(60);
  const [score, setScore] = useState(0);
  const [q, setQ] = useClientRandom(() => makeQuestion(["+", "-", "×"], 2), {
    a: 8,
    b: 5,
    op: "+" as Op,
    answer: 13,
  });
  const [val, setVal] = useState("");
  const [best, setBest] = useState(0);

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => {
      setTime((t) => {
        if (t <= 1) {
          setRunning(false);
          return 0;
        }
        return t - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [running]);

  useEffect(() => {
    if (!running && time === 0) setBest((b) => Math.max(b, score));
  }, [running, time, score]);

  const start = () => {
    setScore(0);
    setTime(60);
    setVal("");
    setQ(makeQuestion(["+", "-", "×"], 2));
    setRunning(true);
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!running || !val.trim()) return;
    recordAttempt("العمليات – تحدي الوقت", Number(val) === q.answer, `${q.a} ${q.op} ${q.b} = ؟`, val, String(q.answer));
    if (Number(val) === q.answer) setScore((s) => s + 1);
    setVal("");
    setQ(makeQuestion(["+", "-", "×"], 2));
  };

  return (
    <Card>
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-extrabold">⏱️ مسابقة السرعة (دقيقة واحدة)</h3>
        <span className="rounded-full bg-accent/25 px-3 py-1 text-sm font-black tabular-nums">
          {time} ث
        </span>
      </div>

      {running ? (
        <div className="mt-6 rounded-2xl bg-secondary p-6 text-center">
          <p className="text-4xl font-black tabular-nums">
            {q.a} {q.op} {q.b} =
          </p>
          <form onSubmit={submit} className="mt-4 flex justify-center gap-2">
            <input
              autoFocus
              value={val}
              onChange={(e) => setVal(e.target.value)}
              inputMode="numeric"
              className="w-32 rounded-xl border border-input bg-card px-4 py-2.5 text-center text-xl font-bold outline-none focus:ring-2 focus:ring-ring"
              aria-label="إجابتك"
            />
            <Btn type="submit" variant="accent">
              التالي
            </Btn>
          </form>
          <p className="mt-3 text-sm font-bold">النقاط: {score}</p>
        </div>
      ) : (
        <div className="mt-6 rounded-2xl bg-secondary p-8 text-center">
          {time === 0 ? (
            <>
              <p className="text-2xl font-black">انتهى الوقت! نتيجتك {score} 🎉</p>
              <p className="mt-1 text-sm font-bold text-muted-foreground">أفضل نتيجة: {best}</p>
            </>
          ) : (
            <p className="text-sm font-bold text-muted-foreground">
              أجب عن أكبر عدد من المسائل خلال ٦٠ ثانية.
            </p>
          )}
          <Btn className="mt-5" onClick={start}>
            {time === 0 ? "إعادة المحاولة" : "ابدئي المسابقة"}
          </Btn>
        </div>
      )}
    </Card>
  );
}

function OperationsPage() {
  return (
    <>
      <PageHero
        emoji="➕"
        title="العمليات الحسابية"
        description="تمارين متدرجة في الجمع والطرح والضرب والقسمة، ومسابقة سرعة لقياس الطلاقة الحسابية."
      />
      <Section title="التمارين والمسابقات">
        <div className="grid gap-5 lg:grid-cols-2">
          <Practice />
          <SpeedRace />
        </div>
      </Section>

    </>
  );
}
