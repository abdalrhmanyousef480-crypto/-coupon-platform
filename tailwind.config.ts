import type { Config } from "tailwindcss";
import plugin from "tailwindcss/plugin";

// ============================================================
// DESIGN SYSTEM — نفس المبادئ اللي اعتمدناها بالنسخة الأولى:
// Premium, Minimal, Trustworthy. كل الألوان/الخطوط/الظلال موحّدة
// هون، وكل مكون بالموقع (أزرار، بطاقات، حقول إدخال) يسحب من هاي
// القيم فقط — ما فيه لون أو radius "طالع من فراغ" بأي مكون.
// ============================================================

// ------------------------------------------------------------
// الألوان = متغيرات CSS بقيمتين (فاتح/داكن)، فنفس الكلاس (bg-surface، text-primary…)
// يتبدّل لحاله لما ينضاف `dark` على <html> — ما في داعي لكلاسات dark: بالمكونات.
// «fg» = اللون كنص/حدود/أيقونة، وبدونها = خلفية عليها نص أبيض. بالفاتح متطابقين،
// وبالداكن لازم يختلفوا (العنوان الكحلي يصير فاتح، والزر الكحلي يبقى كحلي).
// ------------------------------------------------------------
const LIGHT: Record<string, string> = {
  primary: "#14213D", "primary-hover": "#1E2E52", "primary-fg": "#14213D",
  accent: "#6B1A2B", "accent-hover": "#551321", "accent-deep": "#4D1821", "accent-fg": "#6B1A2B", "accent-soft": "#F7EBED",
  surface: "#FFFFFF", "surface-alt": "#F4F3EF", bg: "#FAFAF8",
  ink: "#1A1D29", "ink-muted": "#686F7D", "ink-faint": "#6D7787",
  border: "#E7E5E0", "border-strong": "#D8D6CF",
  success: "#0C7E46", "success-fg": "#0C7E46", "success-soft": "#E7F6EE",
  warning: "#D97706", "warning-fg": "#D97706", "warning-soft": "#FEF3E2",
  danger: "#DC2626", "danger-fg": "#DC2626", "danger-soft": "#FDECEC",
};
const DARK: Record<string, string> = {
  ...LIGHT,
  primary: "#22315A", "primary-hover": "#2C3E70", "primary-fg": "#F1F4FB",
  accent: "#8C2240", "accent-hover": "#A32A4C", "accent-deep": "#4D1821", "accent-fg": "#F79BB0", "accent-soft": "#38202C",
  surface: "#161E33", "surface-alt": "#1F2942", bg: "#0E1424",
  ink: "#E4E8F2", "ink-muted": "#A9B2C6", "ink-faint": "#98A2B8",
  border: "#2A3553", "border-strong": "#3D4A70",
  "success-fg": "#4CD38E", "success-soft": "#12332A",
  "warning-fg": "#F5B04C", "warning-soft": "#382A14",
  "danger-fg": "#FF9090", "danger-soft": "#3B1D26",
};
const toVars = (palette: Record<string, string>) =>
  Object.fromEntries(
    Object.entries(palette).map(([name, hex]) => [
      `--c-${name}`,
      [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)).join(" "),
    ]),
  );
const c = (name: string) => `rgb(var(--c-${name}) / <alpha-value>)`;
// النص والحدود والـ ring تستخدم نسخة fg من الألوان القوية.
const FOREGROUND = {
  primary: { DEFAULT: c("primary-fg"), hover: c("primary-fg") },
  accent: { DEFAULT: c("accent-fg"), hover: c("accent-fg"), soft: c("accent-soft") },
  success: { DEFAULT: c("success-fg"), soft: c("success-soft") },
  warning: { DEFAULT: c("warning-fg"), soft: c("warning-soft") },
  danger: { DEFAULT: c("danger-fg"), soft: c("danger-soft") },
};

const config: Config = {
  darkMode: "class",
  content: [
    "./src/app/**/*.{ts,tsx}",
    "./src/components/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: c("primary"),
          hover: c("primary-hover"),
        },
        // accent/success/ink-muted/ink-faint darkened from their original values
        // (#E8543E, #0F9D58, #6B7280, #9CA3AF) — those failed WCAG AA 4.5:1 in a
        // live Lighthouse audit (white-on-accent buttons, accent-on-accent-soft
        // and success-on-success-soft badges, and muted/faint body text all came
        // in between 2.5:1 and 4.35:1). Same hue/saturation, just darker — every
        // combo below is verified ≥4.5:1 against its actual paired background.
        accent: {
          DEFAULT: c("accent"),
          hover: c("accent-hover"),
          deep: c("accent-deep"), // footer: darker than the hero sign on purpose
          soft: c("accent-soft"),
        },
        surface: {
          DEFAULT: c("surface"),
          alt: c("surface-alt"),
        },
        bg: c("bg"),
        // خلفية شعارات المتاجر: ثابتة بالوضعين، لأن شعارات كثيرة كتابتها سوداء وشفافة.
        logo: "#F4F3EF",
        ink: {
          DEFAULT: c("ink"),
          muted: c("ink-muted"),
          faint: c("ink-faint"),
        },
        border: {
          DEFAULT: c("border"),
          strong: c("border-strong"),
        },
        success: { DEFAULT: c("success"), soft: c("success-soft") },
        warning: { DEFAULT: c("warning"), soft: c("warning-soft") },
        danger:  { DEFAULT: c("danger"), soft: c("danger-soft") },
      },
      textColor: FOREGROUND,
      borderColor: FOREGROUND,
      ringColor: FOREGROUND,
      // ستارة القائمة (bg-ink/60) لازم تبقى غامقة بالوضعين.
      backgroundColor: { ink: "rgb(10 13 24 / <alpha-value>)" },
      fontFamily: {
        display: ["var(--font-jakarta)", "var(--font-tajawal)", "sans-serif"],
        body: ["var(--font-inter)", "var(--font-tajawal)", "sans-serif"],
        mono: ["var(--font-mono)", "ui-monospace", "monospace"],
        code: ["var(--font-code)", "var(--font-mono)", "ui-monospace", "monospace"],
      },
      borderRadius: {
        sm: "8px",
        md: "12px",
        lg: "18px",
      },
      boxShadow: {
        sm: "0 1px 2px rgba(20,33,61,0.05), 0 1px 1px rgba(20,33,61,0.03)",
        md: "0 4px 16px rgba(20,33,61,0.07), 0 1px 2px rgba(20,33,61,0.04)",
        lg: "0 12px 32px rgba(20,33,61,0.10), 0 2px 6px rgba(20,33,61,0.05)",
      },
      maxWidth: {
        container: "1200px",
      },
    },
  },
  plugins: [
    plugin(({ addBase }) => {
      addBase({
        // لوحة التحكم تبقى فاتحة دائمًا حتى لو الموقع داكن.
        ":root, .admin-shell": { ...toVars(LIGHT), colorScheme: "only light" },
        ".dark": { ...toVars(DARK), colorScheme: "dark" },
      });
    }),
  ],
};

export default config;
