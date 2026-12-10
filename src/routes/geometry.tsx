import { recordAttempt } from "../lib/demoResults";
import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useClientRandom } from "../lib/useClientRandom";
import { PageHero, Section, Card } from "../components/site/PageHero";
import { Btn } from "../components/site/Btn";

export const Route = createFileRoute("/geometry")({
  head: () => ({
    meta: [
      { title: "الهندسة | معمل الرياضيات" },
      {
        name: "description",
        content: "استكشاف الأشكال المستوية والمجسمات، وحاسبة المساحة والمحيط، ولعبة تعرّف الأشكال.",
      },
      { property: "og:title", content: "الهندسة" },
      { property: "og:description", content: "أشكال ومجسمات وأنشطة هندسية تفاعلية." },
    ],
  }),
  component: GeometryPage,
});

type Shape = {
  key: string;
  name: string;
  sides: number;
  desc: string;
  svg: React.ReactNode;
};

const poly = (n: number) => {
  const pts = Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2 - Math.PI / 2;
    return `${100 + 70 * Math.cos(a)},${100 + 70 * Math.sin(a)}`;
  }).join(" ");
  return <polygon points={pts} fill="var(--color-primary)" opacity={0.85} />;
};

const shapes: Shape[] = [
  { key: "triangle", name: "مثلث", sides: 3, desc: "ثلاثة أضلاع ومجموع زواياه ١٨٠°.", svg: poly(3) },
  { key: "square", name: "مربع", sides: 4, desc: "أربعة أضلاع متساوية وأربع زوايا قائمة.", svg: <rect x="35" y="35" width="130" height="130" rx="8" fill="var(--color-accent)" /> },
  { key: "rect", name: "مستطيل", sides: 4, desc: "كل ضلعين متقابلين متساويان.", svg: <rect x="20" y="55" width="160" height="90" rx="8" fill="var(--color-success)" /> },
  { key: "pentagon", name: "خماسي", sides: 5, desc: "خمسة أضلاع وخمس زوايا.", svg: poly(5) },
  { key: "hexagon", name: "سداسي", sides: 6, desc: "ستة أضلاع، نجده في خلايا النحل.", svg: poly(6) },
  { key: "circle", name: "دائرة", sides: 0, desc: "لا أضلاع لها، كل نقاطها على بعد ثابت من المركز.", svg: <circle cx="100" cy="100" r="72" fill="var(--color-chart-4)" /> },
];

const solids = [
  { name: "المكعب", faces: 6, edges: 12, vertices: 8, emoji: "🧊" },
  { name: "المتوازي المستطيلات", faces: 6, edges: 12, vertices: 8, emoji: "📦" },
  { name: "الهرم الرباعي", faces: 5, edges: 8, vertices: 5, emoji: "🔺" },
  { name: "الأسطوانة", faces: 3, edges: 2, vertices: 0, emoji: "🥫" },
  { name: "المخروط", faces: 2, edges: 1, vertices: 1, emoji: "🍦" },
  { name: "الكرة", faces: 1, edges: 0, vertices: 0, emoji: "⚽" },
];

function ShapeExplorer() {
  const [active, setActive] = useState(shapes[0]!);
  return (
    <Card>
      <h3 className="text-lg font-extrabold">🔷 مستكشف الأشكال</h3>
      <div className="mt-4 flex flex-wrap gap-2">
        {shapes.map((s) => (
          <button
            key={s.key}
            onClick={() => setActive(s)}
            className={`rounded-full px-3 py-1.5 text-sm font-bold transition-colors ${
              active.key === s.key ? "bg-primary text-primary-foreground" : "bg-secondary"
            }`}
          >
            {s.name}
          </button>
        ))}
      </div>
      <svg viewBox="0 0 200 200" className="mx-auto mt-5 w-56 max-w-full">
        {active.svg}
      </svg>
      <div className="mt-4 rounded-2xl bg-secondary p-4 text-center">
        <p className="text-lg font-extrabold">{active.name}</p>
        <p className="mt-1 text-sm">{active.desc}</p>
        <p className="mt-1 text-xs font-bold text-muted-foreground">
          عدد الأضلاع: {active.sides === 0 ? "لا يوجد" : active.sides}
        </p>
      </div>
    </Card>
  );
}

function AreaCalculator() {
  const [shape, setShape] = useState<"square" | "rect" | "triangle" | "circle">("rect");
  const [a, setA] = useState(6);
  const [b, setB] = useState(4);

  const area =
    shape === "square" ? a * a : shape === "rect" ? a * b : shape === "triangle" ? (a * b) / 2 : Math.PI * a * a;
  const perim =
    shape === "square" ? 4 * a : shape === "rect" ? 2 * (a + b) : shape === "circle" ? 2 * Math.PI * a : null;

  const labels: Record<string, [string, string | null]> = {
    square: ["طول الضلع", null],
    rect: ["الطول", "العرض"],
    triangle: ["القاعدة", "الارتفاع"],
    circle: ["نصف القطر", null],
  };
  const [l1, l2] = labels[shape]!;

  return (
    <Card>
      <h3 className="text-lg font-extrabold">📐 حاسبة المساحة والمحيط</h3>
      <div className="mt-4 flex flex-wrap gap-2">
        {(
          [
            ["square", "مربع"],
            ["rect", "مستطيل"],
            ["triangle", "مثلث"],
            ["circle", "دائرة"],
          ] as const
        ).map(([k, n]) => (
          <button
            key={k}
            onClick={() => setShape(k)}
            className={`rounded-full px-3 py-1.5 text-sm font-bold ${
              shape === k ? "bg-accent text-accent-foreground" : "bg-secondary"
            }`}
          >
            {n}
          </button>
        ))}
      </div>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <label className="text-sm font-bold">
          {l1}
          <input
            type="number"
            min={1}
            value={a}
            onChange={(e) => setA(Math.max(0, Number(e.target.value)))}
            className="mt-1 w-full rounded-xl border border-input bg-card px-3 py-2 font-bold outline-none focus:ring-2 focus:ring-ring"
          />
        </label>
        {l2 && (
          <label className="text-sm font-bold">
            {l2}
            <input
              type="number"
              min={1}
              value={b}
              onChange={(e) => setB(Math.max(0, Number(e.target.value)))}
              className="mt-1 w-full rounded-xl border border-input bg-card px-3 py-2 font-bold outline-none focus:ring-2 focus:ring-ring"
            />
          </label>
        )}
      </div>
      <div className="mt-5 grid grid-cols-2 gap-3 text-center">
        <div className="rounded-xl bg-secondary p-4">
          <p className="text-2xl font-black tabular-nums text-primary">{area.toFixed(2)}</p>
          <p className="text-xs font-bold text-muted-foreground">المساحة (وحدة²)</p>
        </div>
        <div className="rounded-xl bg-secondary p-4">
          <p className="text-2xl font-black tabular-nums text-primary">
            {perim === null ? "—" : perim.toFixed(2)}
          </p>
          <p className="text-xs font-bold text-muted-foreground">المحيط (وحدة)</p>
        </div>
      </div>
    </Card>
  );
}

function GuessShape() {
  const [target, setTarget] = useClientRandom(
    () => shapes[Math.floor(Math.random() * shapes.length)]!,
    shapes[0]!,
  );
  const [msg, setMsg] = useState<string | null>(null);
  const [score, setScore] = useState(0);

  const guess = (s: Shape) => {
    if (msg) return;
    recordAttempt("الهندسة – تخمين الشكل", s.key === target.key, "تعرّف على الشكل المعروض", s.name, target.name);
    if (s.key === target.key) {
      setScore((v) => v + 1);
      setMsg("✅ صحيح! إنه " + target.name);
    } else {
      setMsg("❌ الشكل الصحيح هو " + target.name);
    }
    setTimeout(() => {
      setTarget(shapes[Math.floor(Math.random() * shapes.length)]!);
      setMsg(null);
    }, 1200);
  };

  return (
    <Card>
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-extrabold">🎲 خمّن الشكل</h3>
        <span className="rounded-full bg-secondary px-3 py-1 text-sm font-bold">النقاط {score}</span>
      </div>
      <svg viewBox="0 0 200 200" className="mx-auto mt-4 w-44">
        {target.svg}
      </svg>
      <div className="mt-4 flex flex-wrap justify-center gap-2">
        {shapes.map((s) => (
          <Btn key={s.key} variant="soft" disabled={!!msg} onClick={() => guess(s)}>
            {s.name}
          </Btn>
        ))}
      </div>
      <p className="mt-3 min-h-6 text-center text-sm font-bold">{msg}</p>
    </Card>
  );
}

function GeometryPage() {
  return (
    <>
      <PageHero
        emoji="📐"
        title="الهندسة"
        description="استكشفي الأشكال المستوية والمجسمات، واحسبي المساحة والمحيط، وتحدّي نفسك في تعرّف الأشكال."
      />
      <Section title="الأشكال والمجسمات">
        <div className="grid gap-5 lg:grid-cols-2">
          <ShapeExplorer />
          <AreaCalculator />
        </div>
      </Section>
      <Section title="جدول المجسمات" subtitle="الأوجه والأحرف والرؤوس">
        <div className="surface overflow-x-auto p-2">
          <table className="w-full text-center text-sm">
            <thead>
              <tr className="bg-secondary text-xs font-extrabold">
                <th className="rounded-s-xl p-3">المجسم</th>
                <th className="p-3">الأوجه</th>
                <th className="p-3">الأحرف</th>
                <th className="rounded-e-xl p-3">الرؤوس</th>
              </tr>
            </thead>
            <tbody>
              {solids.map((s) => (
                <tr key={s.name} className="border-b border-border last:border-0">
                  <td className="p-3 font-bold">
                    {s.emoji} {s.name}
                  </td>
                  <td className="p-3 tabular-nums">{s.faces}</td>
                  <td className="p-3 tabular-nums">{s.edges}</td>
                  <td className="p-3 tabular-nums">{s.vertices}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>
      <Section title="تحدّي الأشكال">
        <GuessShape />
      </Section>

    </>
  );
}
