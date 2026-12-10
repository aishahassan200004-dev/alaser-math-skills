import schoolBanner from "../../assets/school-banner.jpeg";
import { Link } from "@tanstack/react-router";
import { useState } from "react";
import { Menu, X, Sigma, LayoutDashboard } from "lucide-react";
import { navItems } from "./nav";

export function SiteHeader() {
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-border/70 bg-background/85 backdrop-blur">
      <div className="flex justify-center border-b border-border/50 bg-white px-4 py-1">
        <img src={schoolBanner} alt="متوسطة العصر النموذجية - بنات" className="h-12 w-auto max-w-full object-contain sm:h-14" />
      </div>
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3">
        <Link to="/" className="flex items-center gap-2.5" onClick={() => setOpen(false)}>
          <span className="hero-gradient grid size-10 place-items-center rounded-2xl text-primary-foreground shadow-sm">
            <Sigma className="size-5" />
          </span>
          <span className="leading-tight">
            <span className="block text-base font-extrabold">معمل الرياضيات</span>
            <span className="block text-[11px] font-semibold text-muted-foreground">
              الإلكتروني التفاعلي
            </span>
          </span>
        </Link>

        <div className="hidden items-center gap-1 lg:flex">
          <nav className="flex flex-wrap items-center justify-end gap-1">
            {navItems.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                activeOptions={{ exact: item.to === "/" }}
                activeProps={{ className: "bg-primary text-primary-foreground" }}
                className="rounded-full px-3 py-1.5 text-[13px] font-bold text-foreground/80 transition-colors hover:bg-secondary"
              >
                <span className="ms-1">{item.emoji}</span>
                {item.label}
              </Link>
            ))}
          </nav>
          
        </div>

        <Link to="/auth" onClick={() => setOpen(false)} className="flex shrink-0 items-center gap-1 rounded-xl bg-primary px-3 py-2 text-xs font-bold text-primary-foreground sm:text-sm"><LayoutDashboard className="size-4"/> لوحة المعلمة</Link>
        <button
          type="button"
          aria-label="القائمة"
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
          className="grid size-10 place-items-center rounded-xl border border-border bg-card lg:hidden"
        >
          {open ? <X className="size-5" /> : <Menu className="size-5" />}
        </button>
      </div>

      {open && (
        <nav className="border-t border-border bg-card px-4 py-3 lg:hidden">
          <ul className="grid gap-1">
            {navItems.map((item) => (
              <li key={item.to}>
                <Link
                  to={item.to}
                  activeOptions={{ exact: item.to === "/" }}
                  activeProps={{ className: "bg-secondary" }}
                  onClick={() => setOpen(false)}
                  className="flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-bold"
                >
                  <span>{item.emoji}</span>
                  {item.label}
                </Link>
              </li>
            ))}
            <li className="pt-1"></li>
          </ul>
        </nav>
      )}
    </header>
  );
}
