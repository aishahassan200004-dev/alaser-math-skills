export type NavItem = {
  to: string;
  label: string;
  emoji: string;
  short: string;
};

export const navItems: NavItem[] = [
  { to: "/", label: "الرئيسية", emoji: "🏠", short: "تعريف بالمعمل وأهدافه" },
  { to: "/numbers", label: "الأعداد والقيمة المنزلية", emoji: "🔢", short: "أنشطة وألعاب تفاعلية" },
  { to: "/operations", label: "العمليات الحسابية", emoji: "➕", short: "تمارين ومسابقات" },
  { to: "/fractions", label: "الكسور", emoji: "🍕", short: "أنشطة تفاعلية وفيديوهات" },
  { to: "/geometry", label: "الهندسة", emoji: "📐", short: "أشكال ومجسمات" },
  { to: "/measurement", label: "القياس", emoji: "📏", short: "أنشطة تطبيقية" },
  { to: "/games", label: "الألعاب والتحديات", emoji: "🎯", short: "مسابقات رياضية" },
];
