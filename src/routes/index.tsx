import schoolLogo from "../assets/school-logo.jpeg";
import { createFileRoute, Link } from "@tanstack/react-router";
import { navItems } from "../components/site/nav";
import { Card, Section } from "../components/site/PageHero";
import { TeacherBadge } from "../components/site/TeacherBadge";
import { Sparkles, Target, Users, Gamepad2 } from "lucide-react";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "معمل الرياضيات الإلكتروني | الرئيسية" },
      {
        name: "description",
        content:
          "معمل الرياضيات الإلكتروني: منصة تفاعلية تجمع أنشطة الأعداد والعمليات والكسور والهندسة والقياس والألعاب وأعمال الطلاب والطالبات في مكان واحد.",
      },
      { property: "og:title", content: "معمل الرياضيات الإلكتروني | الرئيسية" },
      {
        property: "og:description",
        content: "منصة تفاعلية لتعلّم الرياضيات بالأنشطة والألعاب وعرض أعمال الطلاب والطالبات.",
      },
    ],
  }),
  component: Home,
});

const goals = [
  {
    icon: Target,
    title: "تنمية التفكير الرياضي",
    text: "أنشطة تُدرّب الطلاب والطالبات على الاستنتاج وحل المسائل بخطوات منظمة.",
  },
  {
    icon: Gamepad2,
    title: "التعلّم باللعب",
    text: "ألعاب وتحديات تحوّل التمرين إلى متعة ومنافسة شريفة.",
  },
  {
    icon: Sparkles,
    title: "التعلّم النشط",
    text: "أدوات تفاعلية تجعل المفاهيم المجردة ملموسة ومرئية.",
  },
  {
    icon: Users,
    title: "دعم المعلمة والمتعلمين",
    text: "مصادر جاهزة للمعلمة وتقويم فوري يعطي المتعلمين تغذية راجعة.",
  },
];

function Home() {
  const sections = navItems.filter((i) => i.to !== "/");

  return (
    <>
      <section className="hero-gradient text-primary-foreground">
        <div className="grid-paper">
          <div className="mx-auto max-w-6xl px-4 py-16 md:py-24">
            <img src={schoolLogo} alt="شعار مدارس العصر النموذجية" className="mb-5 size-24 rounded-full bg-white object-contain p-1 shadow-md sm:size-28" />
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-sm font-bold">
                🧮 مساحة رقمية للرياضيات
              </span>
              <TeacherBadge />
              <span className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-sm font-bold">مديرة المدرسة: نوال حمدان الشريف</span>
            </div>
            <h1 className="mt-5 text-4xl font-black leading-tight md:text-5xl">
              معمل الرياضيات الإلكتروني
            </h1>
            <h2 className="mt-3 text-xl font-extrabold md:text-2xl">المهارات الأساسية في الرياضيات للمرحلة المتوسطة</h2>
            <p className="mt-2 text-sm font-bold">الفئة المستهدفة: طلاب وطالبات المرحلة المتوسطة</p>
            <p className="mt-4 max-w-2xl text-base leading-9 opacity-95">
              منصة تفاعلية تجمع أنشطة الرياضيات للطلاب والطالبات في مكان واحد: أعداد، عمليات، كسور، هندسة،
              قياس، ألعاب، تقويم إلكتروني، ومصادر للمعلمة — كل شيء يعمل مباشرة من المتصفح.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link
                to="/numbers"
                className="rounded-full bg-accent px-6 py-3 text-sm font-extrabold text-accent-foreground shadow-md transition-transform hover:scale-[1.02]"
              >
                ابدأ النشاط الأول
              </Link>
              <Link
                to="/games"
                className="rounded-full border border-white/40 px-6 py-3 text-sm font-extrabold transition-colors hover:bg-white/10"
              >
                🎯 الألعاب والتحديات
              </Link>
            </div>
          </div>
        </div>
      </section>

      <Section title="أهداف المعمل" subtitle="لماذا أنشأنا هذه المساحة الرقمية؟">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {goals.map((g) => (
            <Card key={g.title}>
              <span className="grid size-11 place-items-center rounded-2xl bg-secondary text-primary">
                <g.icon className="size-5" />
              </span>
              <h3 className="mt-3 text-base font-extrabold">{g.title}</h3>
              <p className="mt-1.5 text-sm leading-7 text-muted-foreground">{g.text}</p>
            </Card>
          ))}
        </div>
      </Section>

      <Section title="أقسام المعمل" subtitle="اختر القسم وابدأ التعلّم فورًا">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {sections.map((s) => (
            <Link key={s.to} to={s.to} className="surface group p-5 transition-all hover:-translate-y-1">
              <span className="text-3xl">{s.emoji}</span>
              <h3 className="mt-3 text-base font-extrabold group-hover:text-primary">{s.label}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{s.short}</p>
              <span className="mt-4 inline-block text-sm font-bold text-primary">الدخول للقسم ←</span>
            </Link>
          ))}
        </div>
      </Section>
    </>
  );
}
