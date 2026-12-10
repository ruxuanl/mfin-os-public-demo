"use client";

import { useEffect, useState } from "react";

export function DesktopAppearance() {
  const [dark, setDark] = useState(false);
  const [focus, setFocus] = useState(false);
  useEffect(() => {
    if (!window.matchMedia("(min-width:681px)").matches) return;
    const initial = localStorage.getItem("mfin-desktop-theme") === "dark";
    const timer = window.setTimeout(() => setDark(initial), 0);
    return () => clearTimeout(timer);
  }, []);
  useEffect(() => {
    if (!window.matchMedia("(min-width:681px)").matches) return;
    document.documentElement.dataset.labTheme = dark ? "dark" : "light";
    localStorage.setItem("mfin-desktop-theme", dark ? "dark" : "light");
    const syncFrame = () => document.querySelectorAll("iframe").forEach(frame => {
      try { if (frame.contentDocument) frame.contentDocument.documentElement.dataset.labTheme = dark ? "dark" : "light"; } catch { /* External frames own their appearance. */ }
    });
    syncFrame();
    document.addEventListener("load", syncFrame, true);
    return () => document.removeEventListener("load", syncFrame, true);
  }, [dark]);
  useEffect(() => {
    if (!window.matchMedia("(min-width:681px)").matches) return;
    document.documentElement.dataset.labFocus = String(focus);
  }, [focus]);
  return <div className="lab-appearance">
    <button className="lab-tool" type="button" onClick={() => setFocus(value => !value)} aria-pressed={focus} aria-label={focus ? "退出专注布局" : "切换专注布局"} title={focus ? "退出专注布局" : "专注布局"}>
      <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M8 4H4v4m12-4h4v4M4 16v4h4m12-4v4h-4" /></svg>
    </button>
    <button className="lab-tool" type="button" onClick={() => setDark(value => !value)} aria-pressed={dark} aria-label={dark ? "切换浅色外观" : "切换深色外观"} title={dark ? "浅色外观" : "深色外观"}>
      <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.5">{dark ? <><circle cx="12" cy="12" r="4" /><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5" /></> : <path d="M20.5 14A8.6 8.6 0 0 1 10 3.5 8.6 8.6 0 1 0 20.5 14Z" />}</svg>
    </button>
  </div>;
}
