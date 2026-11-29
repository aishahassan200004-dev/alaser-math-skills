import { Link } from "@tanstack/react-router";
import { navItems } from "./nav";
import { TeacherName } from "./TeacherBadge";

export function SiteFooter() {
  return (
    <footer className="mt-16 border-t border-border bg-card">
      <div className="mx-auto max-w-6xl px-4 py-10">
        <div className="grid gap-8 md:grid-cols-[1.2fr_2fr]">
          <div>
            <h2 className="text-lg font-extrabold">معمل الرياضيات الإلكتروني</h2>
            <p className="mt-2 max-w-sm text-sm leading-7 text-muted-foreground">
              مساحة رقمية تجمع أنشطة الرياضيات وألعابها ومصادرها في مكان واحد، لتعلّم ممتع وفعّال.
            </p>
          </div>
          <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {navItems.map((item) => (
              <li key={item.to}>
                <Link
                  to={item.to}
                  className="text-sm font-semibold text-muted-foreground transition-colors hover:text-primary"
                >
                  {item.emoji} {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <p className="mt-8 border-t border-border pt-5 text-center text-xs font-semibold text-muted-foreground">
          👩‍🏫 إعداد وإشراف المعلمة: <TeacherName /> — مديرة المدرسة: نوال حمدان الشريف
          <span className="mt-2 block">الفئة المستهدفة: طلاب وطالبات المرحلة المتوسطة</span>
          © {new Date().getFullYear()} معمل الرياضيات الإلكتروني
        </p>
      </div>
    </footer>
  );
}
