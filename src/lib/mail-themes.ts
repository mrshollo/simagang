export interface MailThemeConfig {
  id: string;
  name: string;
  primary: string;
  gradient: string;
  btnHover: string;
  accent: string;
  subtextColor: string;
}

export const MAIL_THEMES: Record<string, MailThemeConfig> = {
  emerald: {
    id: "emerald",
    name: "Emerald Green (Resmi Pemkab)",
    primary: "#10b981",
    gradient: "linear-gradient(135deg, #10b981 0%, #059669 100%)",
    btnHover: "#059669",
    accent: "#ecfdf5",
    subtextColor: "#d1fae5",
  },
  indigo: {
    id: "indigo",
    name: "Royal Indigo (Modern Tech)",
    primary: "#6366f1",
    gradient: "linear-gradient(135deg, #6366f1 0%, #4f46e5 100%)",
    btnHover: "#4338ca",
    accent: "#eef2ff",
    subtextColor: "#e0e7ff",
  },
  blue: {
    id: "blue",
    name: "Ocean Blue (Korporat Elegan)",
    primary: "#2563eb",
    gradient: "linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)",
    btnHover: "#1e40af",
    accent: "#eff6ff",
    subtextColor: "#dbeafe",
  },
  slate: {
    id: "slate",
    name: "Dark Slate (Minimalis Mewah)",
    primary: "#0f172a",
    gradient: "linear-gradient(135deg, #1e293b 0%, #0f172a 100%)",
    btnHover: "#334155",
    accent: "#f8fafc",
    subtextColor: "#94a3b8",
  },
  rose: {
    id: "rose",
    name: "Sunset Rose (Hangat & Dinamis)",
    primary: "#e11d48",
    gradient: "linear-gradient(135deg, #f43f5e 0%, #be123c 100%)",
    btnHover: "#9f1239",
    accent: "#fff1f2",
    subtextColor: "#fecdd3",
  },
};

export function getMailTheme(themeKey?: string | null): MailThemeConfig {
  if (themeKey && MAIL_THEMES[themeKey]) {
    return MAIL_THEMES[themeKey];
  }
  return MAIL_THEMES.emerald;
}
