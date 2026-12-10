import { recordAttempt } from "../lib/demoResults";
import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useClientRandom } from "../lib/useClientRandom";
import { PageHero, Section, Card } from "../components/site/PageHero";
import { VideoLibrary } from "../components/site/VideoLibrary";
import { Btn } from "../components/site/Btn";

export const Route = createFileRoute("/fractions")({
  head: () => ({
    meta: [
      { title: "الكسور | معمل الرياضيات" },
      {
        name: "description",
        content: "أنشطة تفاعلية لتمثيل الكسور ومقارنتها وتبسيطها مع فيديوهات تعليمية مختارة.",
      },
      { property: "og:title", content: "الكسور" },
      { property: "og:description", content: "تمثيل الكسور ومقارنتها وأنشطة تفاعلية." },
    ],
  }),
  component: FractionsPage,
});

function PizzaFraction({ num, den, color }: { num: number; den: number; color: string }) {
  const slices = Array.from({ length: den }, (_, i) => i);
  const r = 90;
  const cx = 100;
  const cy = 100;
  const arc = (i: number) => {
    const a0 = (i / den) * Math.PI * 2 - Math.PI / 2;
    const a1 = ((i + 1) / den) * Math.PI * 2 - Math.PI / 2;
    const x0 = cx + r * Math.cos(a0);
    const y0 = cy + r * Math.sin(a0);
    const x1 = cx + r * Math.cos(a1);
    const y1 = cy + r * Math.sin(a1);
    const large = 1 / den > 0.5 ? 1 : 0;
    if (den === 1) return `M ${cx} ${cy} m -${r} 0 a ${r} ${r} 0 1 1 ${r * 2} 0 a ${r} ${r} 0 1 1 -${r * 2} 0`;
    return `M ${cx} ${cy} L ${x0} ${y0} A ${r} ${r} 0 ${large} 1 ${x1} ${y1} Z`;
  };
  return (
    <svg viewBox="0 0 200 200" className="mx-auto w-52 max-w-full">
      {slices.map((i) => (
        <path
          key={i}
          d={arc(i)}
          fill={i < num ? color : "var(--color-muted)"}
          stroke="var(--color-card)"
          strokeWidth={3}
        />
      ))}
    </svg>
  );
}

function gcd(a: number, b: number): number {
  return b === 0 ? a : gcd(b, a % b);
}

function Visualizer() {
  const [num, setNum] = useState(3);
  const [den, setDen] = useState(8);
  const g = gcd(num, den) || 1;

  return (
    <Card>
      <h3 className="text-lg font-extrabold">🍕 مُصوّر الكسور</h3>
      <p className="mt-1 text-sm text-muted-foreground">
        غيّري البسط والمقام وشاهد الكسر مرسومًا على شكل بيتزا.
      </p>
      <div className="mt-4">
        <PizzaFraction num={Math.min(num, den)} den={den} color="var(--color-accent)" />
      </div>
      <div className="mt-4 grid gap-3">
        <label className="flex items-center gap-3 text-sm font-bold">
          <span className="w-14">البسط</span>
          <input
            type="range"
            min={0}
            max={den}
            value={Math.min(num, den)}
            onChange={(e) => setNum(Number(e.target.value))}
            className="h-2 flex-1 accent-[var(--color-accent)]"
          />
          <span className="w-6 tabular-nums">{Math.min(num, den)}</span>
        </label>
        <label className="flex items-center gap-3 text-sm font-bold">
          <span className="w-14">المقام</span>
          <input
            type="range"
            min={1}
            max={12}
            value={den}
            onChange={(e) => {
              const d = Number(e.target.value);
              setDen(d);
              setNum((n) => Math.min(n, d));
            }}
            className="h-2 flex-1 accent-[var(--color-primary)]"
          />
          <span className="w-6 tabular-nums">{den}</span>
        </label>
      </div>
      <div className="mt-5 grid grid-cols-3 gap-3 text-center">
        <div className="rounded-xl bg-secondary p-3">
          <p className="text-xl font-black">
            {Math.min(num, den)}/{den}
          </p>
          <p className="text-xs font-bold text-muted-foreground">الكسر</p>
        </div>
        <div className="rounded-xl bg-secondary p-3">
          <p className="text-xl font-black tabular-nums">
            {((Math.min(num, den) / den) * 100).toFixed(0)}%
          </p>
          <p className="text-xs font-bold text-muted-foreground">النسبة المئوية</p>
        </div>
        <div className="rounded-xl bg-secondary p-3">
          <p className="text-xl font-black">
            {Math.min(num, den) / g}/{den / g}
          </p>
          <p className="text-xs font-bold text-muted-foreground">أبسط صورة</p>
        </div>
      </div>
    </Card>
  );
}

function randFraction() {
  const den = [2, 3, 4, 5, 6, 8, 10][Math.floor(Math.random() * 7)] ?? 4;
  const num = Math.floor(Math.random() * (den - 1)) + 1;
  return { num, den };
}

function CompareFractions() {
  const [a, setA] = useClientRandom(randFraction, { num: 1, den: 2 });
  const [b, setB] = useClientRandom(randFraction, { num: 2, den: 3 });
  const [msg, setMsg] = useState<string | null>(null);
  const [score, setScore] = useState(0);

  const check = (sign: string) => {
    if (msg) return;
    const va = a.num / a.den;
    const vb = b.num / b.den;
    const right = va > vb ? ">" : va < vb ? "<" : "=";
    recordAttempt("الكسور – المقارنة", sign === right, `${a.num}/${a.den} ؟ ${b.num}/${b.den}`, sign, right);
    if (sign === right) {
      setScore((s) => s + 1);
      setMsg("✅ صحيح! أحسنت");
    } else {
      setMsg(`❌ الصحيح: ${a.num}/${a.den} ${right} ${b.num}/${b.den}`);
    }
    setTimeout(() => {
      setA(randFraction());
      setB(randFraction());
      setMsg(null);
    }, 1300);
  };

  return (
    <Card>
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-extrabold">⚖️ قارن بين الكسرين</h3>
        <span className="rounded-full bg-secondary px-3 py-1 text-sm font-bold">النقاط {score}</span>
      </div>
      <div className="mt-4 grid grid-cols-2 gap-4">
        <div>
          <PizzaFraction num={a.num} den={a.den} color="var(--color-primary)" />
          <p className="mt-2 text-center text-xl font-black">
            {a.num}/{a.den}
          </p>
        </div>
        <div>
          <PizzaFraction num={b.num} den={b.den} color="var(--color-success)" />
          <p className="mt-2 text-center text-xl font-black">
            {b.num}/{b.den}
          </p>
        </div>
      </div>
      <div className="mt-5 flex justify-center gap-3">
        {[">", "=", "<"].map((s) => (
          <Btn key={s} variant="soft" disabled={!!msg} onClick={() => check(s)} className="w-16 text-lg">
            {s}
          </Btn>
        ))}
      </div>
      <p className="mt-3 min-h-6 text-center text-sm font-bold">{msg}</p>
    </Card>
  );
}

const defaultVideos = [
  { id: "v1", youtubeId: "n0FZhQBGgh4", title: "مفهوم الكسر وأجزاؤه" },
  { id: "v2", youtubeId: "1o_1Cj96k3g", title: "مقارنة الكسور" },
];

function FractionsPage() {
  return (
    <>
      <PageHero
        emoji="🍕"
        title="الكسور"
        description="تمثيل بصري للكسور، مقارنة، تبسيط، وفيديوهات تعليمية قصيرة."
      />
      <Section title="الأنشطة التفاعلية">
        <div className="grid gap-5 lg:grid-cols-2">
          <Visualizer />
          <CompareFractions />
        </div>
      </Section>
      <VideoLibrary sectionKey="fractions" defaults={defaultVideos} />

    </>
  );
}
