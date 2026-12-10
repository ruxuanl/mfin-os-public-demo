"use client";

import { usePathname } from "next/navigation";
import { createContext, useContext, useEffect, useState, useSyncExternalStore } from "react";
import { Icon } from "./icon";
import { navigation } from "@/lib/navigation";
import { local, opportunities, type Copy, type Lang, type Opportunity, type Topic } from "@/lib/demo-data";

type DemoData = {
  lang: Lang;
  reviewed: string[];
  completed: string[];
  pipeline: Opportunity[];
  notes: Partial<Record<Topic, string>>;
  briefs: Partial<Record<Topic, string[]>>;
};

const initial: DemoData = {
  lang: "en",
  reviewed: ["s5", "s6"],
  completed: [],
  pipeline: opportunities,
  notes: {},
  briefs: {},
};
const storageKey = "mfin-os-public-demo:v1";
let snapshot = initial;
let loaded = false;
const subscribers = new Set<() => void>();
const subscribeToReadiness = () => () => {};

function subscribe(listener: () => void) {
  if (!loaded) {
    loaded = true;
    try {
      const value = window.localStorage.getItem(storageKey);
      if (value) snapshot = { ...initial, ...JSON.parse(value) };
    } catch {
      // The workspace remains usable in memory if storage is unavailable.
    }
  }
  subscribers.add(listener);
  return () => { subscribers.delete(listener); };
}

function update(change: (data: DemoData) => DemoData) {
  snapshot = change(snapshot);
  try {
    window.localStorage.setItem(storageKey, JSON.stringify(snapshot));
  } catch {
    // The current tab still receives the update.
  }
  subscribers.forEach(listener => listener());
}

type WorkspaceContext = { data: DemoData; update: typeof update; t: (en: string, zh: string) => string;
  copy: (copy: Copy) => string; announce: (message: string) => void };
const Context = createContext<WorkspaceContext | null>(null);

export function useDemo() {
  const value = useContext(Context);
  if (!value) throw new Error("Missing demo workspace");
  return value;
}

export function Workspace({ children }: { children: React.ReactNode }) {
  const data = useSyncExternalStore(subscribe, () => snapshot, () => initial);
  const ready = useSyncExternalStore(subscribeToReadiness, () => true, () => false);
  const [notice, setNotice] = useState({ message: "", revision: 0 });
  const [resetVersion, setResetVersion] = useState(0);
  const pathname = usePathname().split("/")[1] ?? "";
  const t = (en: string, zh: string) => data.lang === "zh" ? zh : en;
  const announce = (message: string) => setNotice(previous => ({ message, revision: previous.revision + 1 }));

  useEffect(() => { document.documentElement.lang = data.lang === "zh" ? "zh-Hans" : "en"; }, [data.lang]);
  useEffect(() => {
    if (!notice.message) return;
    const timeout = window.setTimeout(() => setNotice(previous => ({ ...previous, message: "" })), 3500);
    return () => window.clearTimeout(timeout);
  }, [notice]);

  function reset() {
    update(previous => ({ ...initial, lang: previous.lang }));
    setResetVersion(version => version + 1);
    announce(t("Sample data restored.", "已恢复演示数据。"));
  }

  return (
    <Context.Provider value={{ data, update, t, copy: value => local(value, data.lang), announce }}>
      <div className="app-frame" data-ready={ready}>
        <a className="skip-link" href="#workspace">{t("Skip to workspace", "跳到工作区")}</a>
        <aside className="sidebar">
          <a className="brand" href="/" aria-label="MFin OS">
            <span className="brand-mark">M</span>
            <span><strong>MFin OS</strong><small>{t("Research workspace", "投研工作台")}</small></span>
          </a>
          <nav className="primary-nav" aria-label={t("Workspace", "工作区")}>
            {navigation.map(item => (
              <a key={item.route} href={item.route ? `/${item.route}/` : "/"}
                className={pathname === item.route ? "nav-link is-active" : "nav-link"}
                aria-current={pathname === item.route ? "page" : undefined}>
                <Icon name={item.icon} size={19} /><span>{t(item.en, item.zh)}</span>
              </a>
            ))}
          </nav>
          <div className="demo-sidebar-footer">
            <Icon name="shield" size={19} />
            <span><strong>{t("Public demo", "公开演示")}</strong><small>{t("Synthetic data · browser-only", "合成数据 · 仅存于浏览器")}</small></span>
          </div>
        </aside>
        <div className="main-canvas">
          <header className="control-bar">
            <a className="mobile-brand brand" href="/">
              <span className="brand-mark">M</span><span><strong>MFin OS</strong></span>
            </a>
            <span className="mode"><span />{t("Demo workspace", "演示工作区")}</span>
            <div className="controls">
              <div className="segment" role="group" aria-label={t("Language", "语言")}>
                <button lang="en" type="button" aria-pressed={data.lang === "en"} onClick={() => update(value => ({ ...value, lang: "en" }))}>EN</button>
                <button lang="zh-Hans" type="button" aria-pressed={data.lang === "zh"} onClick={() => update(value => ({ ...value, lang: "zh" }))}>中文</button>
              </div>
              <button type="button" className="button small" onClick={reset}>{t("Reset demo", "重置演示")}</button>
            </div>
          </header>
          <main id="workspace" className="page-content" key={resetVersion}>{children}</main>
        </div>
        <div className="toast-slot" aria-live="polite">{notice.message && <div className="toast" key={notice.revision}><Icon name="check" size={17} />{notice.message}</div>}</div>
      </div>
    </Context.Provider>
  );
}
