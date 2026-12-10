import { recordAttempt } from "../lib/demoResults";
import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { PageHero, Section, Card } from "../components/site/PageHero";
import { Btn } from "../components/site/Btn";

export const Route = createFileRoute("/measurement")({
  head: () => ({
    meta: [
      { title: "القياس | معمل الرياضيات" },
      {
        name: "description",
        content: "أنشطة تطبيقية في وحدات الطول والكتلة والسعة والزمن مع محوّل وحدات ولعبة التقدير.",
      },
      { property: "og:title", content: "القياس" },
      { property: "og:description", content: "محوّل وحدات ولعبة تقدير وأنشطة تطبيقية." },
    ],
  }),
  component: MeasurementPage,
});

const families = {
  length: {
    label: "الطول",
    units: { مليمتر: 0.001, سنتيمتر: 0.01, متر: 1, كيلومتر: 1000 } as Record<string, number>,
  },
  mass: {
    label: "الكتلة",
    units: { جرام: 0.001, كيلوجرام: 1, طن: 1000 } as Record<string, number>,
  },
  capacity: {
    label: "السعة",
    units: { مليلتر: 0.001, لتر: 1 } as Record<string, number>,
  },
  time: {
    label: "الزمن",
    units: { ثانية: 1, دقيقة: 60, ساعة: 3600, يوم: 86400 } as Record<string, number>,
  },
};

type FamilyKey = keyof typeof families;

function Converter() {
  const [fam, setFam] = useState<FamilyKey>("length");
  const units = Object.keys(families[fam].units);
  const [from, setFrom] = useState(units[0]!);
  const [to, setTo] = useState(units[units.length - 1]!);
  const [value, setValue] = useState(1);

  const changeFam = (k: FamilyKey) => {
    const u = Object.keys(families[k].units);
    setFam(k);
    setFrom(u[0]!);
    setTo(u[u.length - 1]!);
  };

  const factorFrom = families[fam].units[from] ?? 1;
  const factorTo = families[fam].units[to] ?? 1;
  const result = (value * factorFrom) / factorTo;

  return (
    <Card>
      <h3 className="text-lg font-extrabold">🔁 محوّل الوحدات</h3>
      <div className="mt-4 flex flex-wrap gap-2">
        {(Object.keys(families) as FamilyKey[]).map((k) => (
          <button
            key={k}
            onClick={() => changeFam(k)}
            className={`rounded-full px-3 py-1.5 text-sm font-bold ${
              fam === k ? "bg-primary text-primary-foreground" : "bg-secondary"
            }`}
          >
            {families[k].label}
          </button>
        ))}
      </div>
      <div className="mt-5 grid gap-3 sm:grid-cols-3">
        <label className="text-sm font-bold">
          القيمة
          <input
            type="number"
            value={value}
            onChange={(e) => setValue(Number(e.target.value))}
            className="mt-1 w-full rounded-xl border border-input bg-card px-3 py-2 font-bold outline-none focus:ring-2 focus:ring-ring"
          />
        </label>
        <label className="text-sm font-bold">
          من
          <select
            value={from}
            onChange={(e) => setFrom(e.target.value)}
            className="mt-1 w-full rounded-xl border border-input bg-card px-3 py-2 font-bold outline-none focus:ring-2 focus:ring-ring"
          >
            {units.map((u) => (
              <option key={u}>{u}</option>
            ))}
          </select>
        </label>
        <label className="text-sm font-bold">
          إلى
          <select
            value={to}
            onChange={(e) => setTo(e.target.value)}
            className="mt-1 w-full rounded-xl border border-input bg-card px-3 py-2 font-bold outline-none focus:ring-2 focus:ring-ring"
          >
            {units.map((u) => (
              <option key={u}>{u}</option>
            ))}
          </select>
        </label>
      </div>
      <div className="mt-5 rounded-2xl bg-secondary p-5 text-center">
        <p className="text-3xl font-black tabular-nums text-primary">
          {Number.isFinite(result) ? Number(result.toFixed(4)) : 0}
        </p>
        <p className="mt-1 text-sm font-bold">
          {value} {from} = {Number(result.toFixed(4))} {to}
        </p>
      </div>
    </Card>
  );
}

const estimateItems = [
  { name: "طول قلم الرصاص", unit: "سنتيمتر", answer: 18, min: 5, max: 40 },
  { name: "كتلة تفاحة", unit: "جرام", answer: 150, min: 50, max: 400 },
  { name: "سعة كوب ماء", unit: "مليلتر", answer: 250, min: 50, max: 600 },
  { name: "ارتفاع باب الفصل", unit: "سنتيمتر", answer: 210, min: 100, max: 300 },
  { name: "مدة الحصة الدراسية", unit: "دقيقة", answer: 45, min: 10, max: 90 },
];

function EstimateGame() {
  const [i, setI] = useState(0);
  const item = estimateItems[i]!;
  const [guess, setGuess] = useState(item.min);
  const [msg, setMsg] = useState<string | null>(null);
  const [score, setScore] = useState(0);

  const check = () => {
    if (msg) return;
    const diff = Math.abs(guess - item.answer) / item.answer;
    recordAttempt("القياس – التقدير", diff <= 0.2, `قدّر ${item.name}`, `${guess} ${item.unit}`, `${item.answer} ${item.unit} (هامش 20%)`);
    if (diff <= 0.2) {
      setScore((s) => s + 1);
      setMsg(`✅ تقدير ممتاز! القيمة التقريبية ${item.answer} ${item.unit}`);
    } else {
      setMsg(`🔁 قريب! القيمة التقريبية ${item.answer} ${item.unit}`);
    }
  };

  const next = () => {
    const n = (i + 1) % estimateItems.length;
    setI(n);
    setGuess(estimateItems[n]!.min);
    setMsg(null);
  };

  return (
    <Card>
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-extrabold">🎯 لعبة التقدير</h3>
        <span className="rounded-full bg-secondary px-3 py-1 text-sm font-bold">النقاط {score}</span>
      </div>
      <p className="mt-4 text-center text-lg font-extrabold">كم يبلغ {item.name}؟</p>
      <div className="mt-4 flex items-center gap-3">
        <input
          type="range"
          min={item.min}
          max={item.max}
          value={guess}
          onChange={(e) => setGuess(Number(e.target.value))}
          className="h-2 flex-1 accent-[var(--color-accent)]"
          aria-label="تقديرك"
        />
        <span className="w-28 text-sm font-black tabular-nums">
          {guess} {item.unit}
        </span>
      </div>
      <div className="mt-4 flex justify-center gap-3">
        <Btn onClick={check} disabled={!!msg}>
          تحقّق
        </Btn>
        <Btn variant="outline" onClick={next}>
          السؤال التالي
        </Btn>
      </div>
      <p className="mt-3 min-h-6 text-center text-sm font-bold">{msg}</p>
    </Card>
  );
}

function ClockActivity() {
  const [h, setH] = useState(3);
  const [m, setM] = useState(30);
  const hAngle = ((h % 12) + m / 60) * 30;
  const mAngle = m * 6;
  return (
    <Card>
      <h3 className="text-lg font-extrabold">🕰️ اقرئي الساعة</h3>
      <svg viewBox="0 0 200 200" className="mx-auto mt-4 w-52">
        <circle cx="100" cy="100" r="92" fill="var(--color-card)" stroke="var(--color-primary)" strokeWidth="6" />
        {Array.from({ length: 12 }).map((_, i) => {
          const a = ((i + 1) / 12) * Math.PI * 2 - Math.PI / 2;
          return (
            <text
              key={i}
              x={(100 + 74 * Math.cos(a)).toFixed(2)}
              y={(100 + 74 * Math.sin(a) + 6).toFixed(2)}
              textAnchor="middle"
              fontSize="16"
              fontWeight="800"
              fill="var(--color-foreground)"
            >
              {i + 1}
            </text>
          );
        })}
        <line
          x1="100"
          y1="100"
          x2={(100 + 45 * Math.cos((hAngle * Math.PI) / 180 - Math.PI / 2)).toFixed(2)}
          y2={(100 + 45 * Math.sin((hAngle * Math.PI) / 180 - Math.PI / 2)).toFixed(2)}
          stroke="var(--color-primary)"
          strokeWidth="7"
          strokeLinecap="round"
        />
        <line
          x1="100"
          y1="100"
          x2={(100 + 66 * Math.cos((mAngle * Math.PI) / 180 - Math.PI / 2)).toFixed(2)}
          y2={(100 + 66 * Math.sin((mAngle * Math.PI) / 180 - Math.PI / 2)).toFixed(2)}
          stroke="var(--color-accent)"
          strokeWidth="5"
          strokeLinecap="round"
        />
        <circle cx="100" cy="100" r="6" fill="var(--color-foreground)" />
      </svg>
      <div className="mt-4 grid gap-3">
        <label className="flex items-center gap-3 text-sm font-bold">
          <span className="w-16">الساعات</span>
          <input type="range" min={1} max={12} value={h} onChange={(e) => setH(Number(e.target.value))} className="h-2 flex-1 accent-[var(--color-primary)]" />
          <span className="w-8 tabular-nums">{h}</span>
        </label>
        <label className="flex items-center gap-3 text-sm font-bold">
          <span className="w-16">الدقائق</span>
          <input type="range" min={0} max={55} step={5} value={m} onChange={(e) => setM(Number(e.target.value))} className="h-2 flex-1 accent-[var(--color-accent)]" />
          <span className="w-8 tabular-nums">{m}</span>
        </label>
      </div>
      <p className="mt-4 rounded-2xl bg-secondary p-4 text-center text-2xl font-black tabular-nums">
        {String(h).padStart(2, "0")}:{String(m).padStart(2, "0")}
      </p>
    </Card>
  );
}

function MeasurementPage() {
  return (
    <>
      <PageHero
        emoji="📏"
        title="القياس"
        description="وحدات الطول والكتلة والسعة والزمن، مع محوّل وحدات، ولعبة تقدير، ونشاط قراءة الساعة."
      />
      <Section title="الأنشطة التطبيقية">
        <div className="grid gap-5 lg:grid-cols-2">
          <Converter />
          <EstimateGame />
        </div>
        <div className="mt-5">
          <ClockActivity />
        </div>
      </Section>

    </>
  );
}
