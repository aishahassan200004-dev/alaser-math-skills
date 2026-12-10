import { recordAttempt } from "../lib/demoResults";
import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useMemo, useState } from "react";
import { useClientRandom } from "../lib/useClientRandom";
import { PageHero, Section, Card } from "../components/site/PageHero";
import { Btn } from "../components/site/Btn";

export const Route = createFileRoute("/numbers")({
  head: () => ({
    meta: [
      { title: "الأعداد والقيمة المنزلية | معمل الرياضيات" },
      {
        name: "description",
        content: "أنشطة تفاعلية لبناء الأعداد وفهم القيمة المنزلية ولعبة مقارنة الأعداد.",
      },
      { property: "og:title", content: "الأعداد والقيمة المنزلية" },
      { property: "og:description", content: "بناء الأعداد، القيمة المنزلية، ولعبة المقارنة." },
    ],
  }),
  component: NumbersPage,
});

const ones = ["", "واحد", "اثنان", "ثلاثة", "أربعة", "خمسة", "ستة", "سبعة", "ثمانية", "تسعة"];
const tensWords = [
  "",
  "عشرة",
  "عشرون",
  "ثلاثون",
  "أربعون",
  "خمسون",
  "ستون",
  "سبعون",
  "ثمانون",
  "تسعون",
];

function toArabicWords(h: number, t: number, o: number) {
  const parts: string[] = [];
  if (h) parts.push(h === 1 ? "مائة" : h === 2 ? "مائتان" : `${ones[h] ?? ""}مائة`);
  if (t) parts.push(tensWords[t] ?? "");
  if (o) parts.push(ones[o] ?? "");
  if (parts.length === 0) return "صفر";
  return parts.join(" و");
}

function Blocks({ count, color, label }: { count: number; color: string; label: string }) {
  return (
    <div>
      <p className="mb-2 text-center text-sm font-bold">{label}</p>
      <div className="flex min-h-16 flex-wrap justify-center gap-1 rounded-xl bg-muted p-2">
        {Array.from({ length: count }).map((_, i) => (
          <span key={i} className={`size-5 rounded ${color}`} />
        ))}
      </div>
    </div>
  );
}

function PlaceValueBuilder() {
  const [h, setH] = useState(3);
  const [t, setT] = useState(4);
  const [o, setO] = useState(2);
  const value = h * 100 + t * 10 + o;

  const row = (
    label: string,
    v: number,
    set: (n: number) => void,
    color: string,
    weight: number,
  ) => (
    <div className="flex items-center gap-3">
      <span className={`w-16 rounded-lg px-2 py-1 text-center text-sm font-bold ${color}`}>
        {label}
      </span>
      <input
        type="range"
        min={0}
        max={9}
        value={v}
        onChange={(e) => set(Number(e.target.value))}
        className="h-2 flex-1 cursor-pointer accent-[var(--color-primary)]"
        aria-label={label}
      />
      <span className="w-24 text-sm font-bold tabular-nums">
        {v} × {weight} = {v * weight}
      </span>
    </div>
  );

  return (
    <Card>
      <h3 className="text-lg font-extrabold">🧱 بناء العدد بالقيمة المنزلية</h3>
      <p className="mt-1 text-sm text-muted-foreground">
        حرّك المؤشرات لتكوين العدد، ولاحظي كيف تتغير المكعبات وقراءة العدد.
      </p>
      <div className="mt-5 grid gap-3">
        {row("المئات", h, setH, "bg-primary/15 text-primary", 100)}
        {row("العشرات", t, setT, "bg-accent/25 text-accent-foreground", 10)}
        {row("الآحاد", o, setO, "bg-success/20 text-foreground", 1)}
      </div>
      <div className="mt-5 grid gap-3 sm:grid-cols-3">
        <Blocks count={h} color="bg-primary" label="مئات" />
        <Blocks count={t} color="bg-accent" label="عشرات" />
        <Blocks count={o} color="bg-success" label="آحاد" />
      </div>
      <div className="mt-5 rounded-2xl bg-secondary p-4 text-center">
        <p className="text-4xl font-black tabular-nums text-primary">{value}</p>
        <p className="mt-1 text-sm font-bold">{toArabicWords(h, t, o)}</p>
        <p className="mt-1 text-xs text-muted-foreground">
          {h * 100} + {t * 10} + {o} = {value}
        </p>
      </div>
    </Card>
  );
}

function randNum() {
  return Math.floor(Math.random() * 900) + 100;
}

function CompareGame() {
  const [pair, setPair] = useClientRandom<[number, number]>(() => [randNum(), randNum()], [125, 471]);
  const [score, setScore] = useState(0);
  const [tries, setTries] = useState(0);
  const [msg, setMsg] = useState<string | null>(null);

  const answer = useMemo(() => {
    if (pair[0] > pair[1]) return ">";
    if (pair[0] < pair[1]) return "<";
    return "=";
  }, [pair]);

  const choose = useCallback(
    (sign: string) => {
      if (msg) return;
      recordAttempt("الأعداد – المقارنة", sign === answer, `${pair[0]} ؟ ${pair[1]}`, sign, answer);
      setTries((n) => n + 1);
      if (sign === answer) {
        setScore((s) => s + 1);
        setMsg("✅ إجابة صحيحة! أحسنت");
      } else {
        setMsg(`❌ الإجابة الصحيحة: ${pair[0]} ${answer} ${pair[1]}`);
      }
      setTimeout(() => {
        setPair([randNum(), randNum()]);
        setMsg(null);
      }, 1100);
    },
    [answer, pair, msg],
  );

  return (
    <Card>
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-extrabold">⚖️ لعبة: أيهما أكبر؟</h3>
        <span className="rounded-full bg-secondary px-3 py-1 text-sm font-bold">
          النقاط {score} / {tries}
        </span>
      </div>
      <div className="mt-5 flex items-center justify-center gap-4">
        <span className="rounded-2xl bg-primary/10 px-6 py-4 text-3xl font-black tabular-nums text-primary">
          {pair[0]}
        </span>
        <span className="text-2xl font-black text-muted-foreground">؟</span>
        <span className="rounded-2xl bg-primary/10 px-6 py-4 text-3xl font-black tabular-nums text-primary">
          {pair[1]}
        </span>
      </div>
      <div className="mt-5 flex justify-center gap-3">
        {[">", "=", "<"].map((s) => (
          <Btn key={s} variant="soft" onClick={() => choose(s)} disabled={!!msg} className="w-16 text-lg">
            {s}
          </Btn>
        ))}
      </div>
      <p className="mt-4 min-h-6 text-center text-sm font-bold">{msg}</p>
    </Card>
  );
}

function OrderActivity() {
  const [nums, setNums] = useClientRandom<number[]>(
    () => Array.from({ length: 5 }, () => Math.floor(Math.random() * 99) + 1),
    [12, 45, 8, 73, 30],
  );
  const [checked, setChecked] = useState<null | boolean>(null);

  const move = (i: number, dir: -1 | 1) => {
    const j = i + dir;
    if (j < 0 || j >= nums.length) return;
    const copy = [...nums];
    const tmp = copy[i]!;
    copy[i] = copy[j]!;
    copy[j] = tmp;
    setNums(copy);
    setChecked(null);
  };

  return (
    <Card>
      <h3 className="text-lg font-extrabold">🔃 رتّب الأعداد تصاعديًا</h3>
      <p className="mt-1 text-sm text-muted-foreground">استخدم الأسهم لتبديل مواقع الأعداد.</p>
      <div className="mt-5 flex flex-wrap justify-center gap-2">
        {nums.map((n, i) => (
          <div key={i} className="rounded-2xl border border-border bg-card p-2 text-center">
            <p className="px-3 py-1 text-2xl font-black tabular-nums">{n}</p>
            <div className="mt-1 flex gap-1">
              <button
                onClick={() => move(i, 1)}
                className="rounded-lg bg-secondary px-2 py-1 text-xs font-bold"
                aria-label="تحريك لليسار"
              >
                ←
              </button>
              <button
                onClick={() => move(i, -1)}
                className="rounded-lg bg-secondary px-2 py-1 text-xs font-bold"
                aria-label="تحريك لليمين"
              >
                →
              </button>
            </div>
          </div>
        ))}
      </div>
      <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
        <Btn onClick={() => { if (checked !== null) return; const ok = nums.every((n, i) => i === 0 || nums[i - 1]! <= n); setChecked(ok); recordAttempt("الأعداد – الترتيب", ok, "رتّب الأعداد تصاعدياً", nums.join("، "), [...nums].sort((a,b)=>a-b).join("، ")); }}>
          تحقّق من الترتيب
        </Btn>
        <Btn
          variant="outline"
          onClick={() => {
            setNums(Array.from({ length: 5 }, () => Math.floor(Math.random() * 99) + 1));
            setChecked(null);
          }}
        >
          أعداد جديدة
        </Btn>
      </div>
      {checked !== null && (
        <p className="mt-3 text-center text-sm font-bold">
          {checked ? "🎉 ترتيب صحيح تمامًا!" : "🔁 ليس بعد، حاول مرة أخرى."}
        </p>
      )}
    </Card>
  );
}

function NumbersPage() {
  return (
    <>
      <PageHero
        emoji="🔢"
        title="الأعداد والقيمة المنزلية"
        description="أنشطة تفاعلية لبناء الأعداد وقراءتها ومقارنتها وترتيبها، مع تمثيل بصري بالمكعبات."
      />
      <Section title="الأنشطة التفاعلية">
        <div className="grid gap-5 lg:grid-cols-2">
          <PlaceValueBuilder />
          <div className="grid gap-5">
            <CompareGame />
            <OrderActivity />
          </div>
        </div>
      </Section>

    </>
  );
}
