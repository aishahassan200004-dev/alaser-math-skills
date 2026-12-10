import { recordAttempt } from "../lib/demoResults";
import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useClientRandom } from "../lib/useClientRandom";
import { PageHero, Section, Card } from "../components/site/PageHero";
import { Btn } from "../components/site/Btn";

export const Route = createFileRoute("/games")({
  head: () => ({
    meta: [
      { title: "الألعاب والتحديات | معمل الرياضيات" },
      {
        name: "description",
        content: "لعبة المطابقة الرياضية، تحدي السلسلة العددية، ولغز الأرقام لتنمية التفكير.",
      },
      { property: "og:title", content: "الألعاب والتحديات" },
      { property: "og:description", content: "مسابقات وألعاب رياضية تفاعلية." },
    ],
  }),
  component: GamesPage,
});

type CardItem = { id: number; text: string; pair: number };

function buildDeck(): CardItem[] {
  const pairs = Array.from({ length: 6 }, () => {
    const a = Math.floor(Math.random() * 9) + 2;
    const b = Math.floor(Math.random() * 9) + 2;
    return { expr: `${a} × ${b}`, val: String(a * b) };
  });
  const items: CardItem[] = [];
  pairs.forEach((p, i) => {
    items.push({ id: i * 2, text: p.expr, pair: i });
    items.push({ id: i * 2 + 1, text: p.val, pair: i });
  });
  return items.sort(() => Math.random() - 0.5);
}

function MemoryMatch() {
  const [deck, setDeck] = useState<CardItem[]>([]);
  const [open, setOpen] = useState<number[]>([]);
  const [done, setDone] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);

  useEffect(() => setDeck(buildDeck()), []);

  const flip = (idx: number) => {
    if (open.length === 2 || open.includes(idx) || done.includes(deck[idx]!.pair)) return;
    const next = [...open, idx];
    setOpen(next);
    if (next.length === 2) {
      setMoves((m) => m + 1);
      const [i, j] = next as [number, number];
      recordAttempt("الألعاب – المطابقة", deck[i]!.pair === deck[j]!.pair, `طابق ${deck[i]!.text}`, deck[j]!.text, deck.find(c=>c.pair===deck[i]!.pair && c.id!==deck[i]!.id)?.text ?? "");
      if (deck[i]!.pair === deck[j]!.pair) {
        setDone((d) => [...d, deck[i]!.pair]);
        setOpen([]);
      } else {
        setTimeout(() => setOpen([]), 800);
      }
    }
  };

  const reset = () => {
    setDeck(buildDeck());
    setOpen([]);
    setDone([]);
    setMoves(0);
  };

  const finished = done.length === 6 && deck.length > 0;

  return (
    <Card>
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-extrabold">🃏 المطابقة الرياضية</h3>
        <span className="rounded-full bg-secondary px-3 py-1 text-sm font-bold">المحاولات {moves}</span>
      </div>
      <p className="mt-1 text-sm text-muted-foreground">طابق كل عملية ضرب مع ناتجها.</p>
      <div className="mt-4 grid grid-cols-3 gap-2 sm:grid-cols-4">
        {deck.map((c, idx) => {
          const shown = open.includes(idx) || done.includes(c.pair);
          return (
            <button
              key={c.id}
              onClick={() => flip(idx)}
              className={`h-16 rounded-xl text-base font-black transition-all ${
                done.includes(c.pair)
                  ? "bg-success text-success-foreground"
                  : shown
                    ? "bg-primary text-primary-foreground"
                    : "bg-secondary text-transparent"
              }`}
            >
              {shown ? c.text : "؟"}
            </button>
          );
        })}
      </div>
      <div className="mt-4 flex items-center justify-center gap-3">
        {finished && <p className="text-sm font-bold">🎉 أحسنت! أنهيتِ اللعبة في {moves} محاولة</p>}
        <Btn variant="outline" onClick={reset}>
          لعبة جديدة
        </Btn>
      </div>
    </Card>
  );
}

function makeSequence() {
  const start = Math.floor(Math.random() * 9) + 1;
  const step = Math.floor(Math.random() * 8) + 2;
  const mult = Math.random() > 0.6;
  const seq = Array.from({ length: 5 }, (_, i) => (mult ? start * Math.pow(2, i) : start + step * i));
  return { seq: seq.slice(0, 4), answer: seq[4]!, hint: mult ? "نمط ضربي" : `نمط جمعي (+${step})` };
}

function SequenceChallenge() {
  const [q, setQ] = useClientRandom(makeSequence, {
    seq: [2, 4, 6, 8],
    answer: 10,
    hint: "نمط جمعي (+2)",
  });
  const [val, setVal] = useState("");
  const [msg, setMsg] = useState<string | null>(null);
  const [score, setScore] = useState(0);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (msg || !val.trim()) return;
    recordAttempt("الألعاب – السلسلة", Number(val) === q.answer, q.seq.join("، ")+"، ؟", val, String(q.answer));
    if (Number(val) === q.answer) {
      setScore((s) => s + 1);
      setMsg("✅ ممتاز! اكتشفت النمط");
    } else {
      setMsg(`❌ العدد الصحيح هو ${q.answer} — ${q.hint}`);
    }
    setTimeout(() => {
      setQ(makeSequence());
      setVal("");
      setMsg(null);
    }, 1500);
  };

  return (
    <Card>
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-extrabold">🔗 تحدي السلسلة العددية</h3>
        <span className="rounded-full bg-secondary px-3 py-1 text-sm font-bold">النقاط {score}</span>
      </div>
      <p className="mt-1 text-sm text-muted-foreground">ما العدد التالي في السلسلة؟</p>
      <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
        {q.seq.map((n, i) => (
          <span key={i} className="rounded-xl bg-secondary px-4 py-3 text-xl font-black tabular-nums">
            {n}
          </span>
        ))}
        <span className="rounded-xl bg-accent/30 px-4 py-3 text-xl font-black">؟</span>
      </div>
      <form onSubmit={submit} className="mt-5 flex justify-center gap-2">
        <input
          value={val}
          onChange={(e) => setVal(e.target.value)}
          inputMode="numeric"
          className="w-32 rounded-xl border border-input bg-card px-4 py-2.5 text-center text-lg font-bold outline-none focus:ring-2 focus:ring-ring"
          aria-label="إجابتك"
        />
        <Btn type="submit" disabled={!!msg}>
          تحقّق
        </Btn>
      </form>
      <p className="mt-3 min-h-6 text-center text-sm font-bold">{msg}</p>
    </Card>
  );
}

function GuessNumber() {
  const [secret, setSecret] = useClientRandom(() => Math.floor(Math.random() * 100) + 1, 42);
  const [val, setVal] = useState("");
  const [tries, setTries] = useState(0);
  const [hint, setHint] = useState("خمّن عددًا بين ١ و ١٠٠");

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const g = Number(val);
    if (!g || g < 1 || g > 100) return;
    recordAttempt("الألعاب – العدد السري", g === secret, "خمّن العدد السري", String(g), String(secret));
    setTries((t) => t + 1);
    if (g === secret) setHint(`🎉 صحيح! العدد هو ${secret} بعد ${tries + 1} محاولة`);
    else setHint(g > secret ? "⬇️ العدد أصغر من ذلك" : "⬆️ العدد أكبر من ذلك");
    setVal("");
  };

  return (
    <Card>
      <h3 className="text-lg font-extrabold">🔍 خمّن العدد السري</h3>
      <p className="mt-4 rounded-2xl bg-secondary p-5 text-center text-base font-bold">{hint}</p>
      <form onSubmit={submit} className="mt-4 flex justify-center gap-2">
        <input
          value={val}
          onChange={(e) => setVal(e.target.value)}
          inputMode="numeric"
          className="w-32 rounded-xl border border-input bg-card px-4 py-2.5 text-center text-lg font-bold outline-none focus:ring-2 focus:ring-ring"
          aria-label="تخمينك"
        />
        <Btn type="submit">تخمين</Btn>
        <Btn
          type="button"
          variant="outline"
          onClick={() => {
            setSecret(Math.floor(Math.random() * 100) + 1);
            setTries(0);
            setHint("خمّن عددًا بين ١ و ١٠٠");
          }}
        >
          جولة جديدة
        </Btn>
      </form>
    </Card>
  );
}

function GamesPage() {
  return (
    <>
      <PageHero
        emoji="🎯"
        title="الألعاب والتحديات"
        description="ألعاب رياضية تنمّي سرعة الحساب واكتشاف الأنماط والتفكير المنطقي."
      />
      <Section title="العبي وتحدّي نفسك">
        <div className="grid gap-5">
          <MemoryMatch />
          <div className="grid gap-5 lg:grid-cols-2">
            <SequenceChallenge />
            <GuessNumber />
          </div>
        </div>
      </Section>

    </>
  );
}
