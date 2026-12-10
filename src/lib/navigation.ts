export const navigation = [
  { route: "", icon: "today", en: "Today", zh: "今日" },
  { route: "research", icon: "chart", en: "Research", zh: "投研" },
  { route: "inbox", icon: "inbox", en: "Inbox", zh: "收件箱" },
  { route: "internships", icon: "briefcase", en: "Pipeline", zh: "求职" },
  { route: "review", icon: "sparkle", en: "Workflows", zh: "工作流" },
  { route: "about", icon: "book", en: "About", zh: "关于" },
] as const;

export type Section = (typeof navigation)[number]["route"];
export type IconName = (typeof navigation)[number]["icon"] | "calendar" | "compass" | "file"
  | "search" | "more" | "settings" | "shield" | "arrow" | "check" | "logout";
