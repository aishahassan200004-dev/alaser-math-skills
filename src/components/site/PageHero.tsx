import type { ReactNode } from "react";

export function PageHero({
  emoji,
  title,
  description,
  children,
}: {
  emoji: string;
  title: string;
  description: string;
  children?: ReactNode;
}) {
  return (
    <section className="hero-gradient text-primary-foreground">
      <div className="grid-paper">
        <div className="mx-auto max-w-6xl px-4 py-12 md:py-16">
          <span className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-sm font-bold">
            <span>{emoji}</span> معمل الرياضيات
          </span>
          <h1 className="mt-4 text-3xl font-black md:text-4xl">{title}</h1>
          <p className="mt-3 max-w-2xl text-sm leading-8 opacity-90 md:text-base">{description}</p>
          {children}
        </div>
      </div>
    </section>
  );
}

export function Section({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle?: string;
  children: ReactNode;
}) {
  return (
    <section className="mx-auto max-w-6xl px-4 py-10">
      <h2 className="text-xl font-extrabold md:text-2xl">{title}</h2>
      {subtitle && <p className="mt-1 text-sm text-muted-foreground">{subtitle}</p>}
      <div className="mt-5">{children}</div>
    </section>
  );
}

export function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`surface p-5 ${className}`}>{children}</div>;
}
