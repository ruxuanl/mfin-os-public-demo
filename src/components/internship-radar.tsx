"use client";

import { useEffect, useId, useRef, useState } from "react";
import { Icon } from "@/components/icon";
import { SubmitButton } from "@/components/operation-feedback";
import { radarDefaults, radarDirections, radarRegions, radarTypes, radarPeriods, radarCategory, type RadarSnapshot } from "@/lib/jobs/radar-model";
import { radarHeadline, radarItemType } from "@/lib/jobs/radar-results";
import { radarSourceOptions, type RadarSource } from "@/lib/jobs/radar-sources";
import { sampleRadarResults, type SampleRadarItem } from "@/lib/jobs/public-radar";

function ChoiceGroup({ title, name, options, selected, onChange, tone, expanded, pinned, onOpen, onClose }: {
  title: string; name: string; options: string[]; selected: string[]; onChange: (values: string[]) => void; tone: string;
  expanded: boolean; pinned: boolean; onOpen: (pin: boolean) => void; onClose: () => void;
}) {
  const id = useId();
  const trigger = useRef<HTMLButtonElement>(null);
  const single = name === "publishedWithin";
  const summary = single ? `最近 ${selected[0]} 天` : selected.length === options.length ? "全部" : selected.join("、") || "请选择";
  return <fieldset className={`radar-filter radar-filter-${tone}${expanded ? " is-open" : ""}`}
    onPointerEnter={event => { if (event.pointerType === "mouse" && window.matchMedia("(min-width: 681px) and (hover: hover)").matches) onOpen(false); }}
    onPointerLeave={() => { if (!pinned && !document.activeElement?.closest(`[data-radar-group="${name}"]`)) onClose(); }}
    onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget as Node | null)) onClose(); }}
    onKeyDown={event => { if (event.key === "Escape") { event.preventDefault(); onClose(); trigger.current?.focus(); } }}
    data-radar-group={name}>
    <legend>{title}</legend>
    <button ref={trigger} className="radar-filter-trigger" type="button" aria-expanded={expanded} aria-controls={id}
      onClick={() => { if (expanded && pinned) onClose(); else onOpen(true); }}>
      <span><span className="radar-filter-title">{title}</span><strong>{summary}</strong></span><Icon name="arrow" size={16} />
    </button>
    <div className="radar-filter-popover" id={id}>
      <div className="radar-filter-options">
        <p>{single ? "选择一个时间范围" : "可选择多个条件"}</p>
        <div className="radar-choices">{options.map(value => <label key={value} className={selected.includes(value) ? "is-selected" : ""}>
          <input type={single ? "radio" : "checkbox"} name={name} value={value} checked={selected.includes(value)} onChange={event => {
            onChange(single ? [value] : event.target.checked ? [...selected, value] : selected.filter(item => item !== value));
          }} />
          {single ? `${value}天内` : value}
        </label>)}</div>
      </div>
    </div>
  </fieldset>;
}
function savedChoices(value: string, options: string[], fallback: string[]) {
  const values = value.split(",").filter(x => options.includes(x));
  return values.length ? values : fallback;
}

function DiscoveryCard({ item }: { item: SampleRadarItem }) {
  const [decision, setDecision] = useState<"added" | "ignored">();
  return <article className="radar-job">
    <div className="radar-job-heading"><h3>{radarHeadline(item)}</h3>
      {decision && <span role="status" className="phase-badge">{decision === "added" ? "已加入模拟候选" : "已忽略"}</span>}
    </div>
    <div className="radar-job-tags"><span className="radar-tag-sector">{radarCategory(item)}</span><span>{radarItemType(item)}</span><span>{item.sampleChannel} · 模拟</span></div>
    <dl className="radar-job-facts">
      <div className="radar-fact-time"><dt>样例发布时间</dt><dd>{item.publishedAt}</dd></div>
      <div><dt>工作地点</dt><dd>{item.location}</dd></div>
      <div className="radar-fact-apply"><dt>投递方式</dt><dd>模拟申请</dd><small>在本页体验候选确认</small></div>
    </dl>
    <p className="radar-jd"><span>岗位职责</span>{item.jdSummary}</p>
    <details className="radar-evidence"><summary>核对来源与字段</summary>
      <p>{item.warning}</p><div className="field-grid"><label>确认公司<input defaultValue={item.company} disabled={!!decision} /></label><label>确认岗位<input defaultValue={item.title} disabled={!!decision} /></label></div>
      <details><summary>查看样例岗位证据</summary><p className="radar-raw">{item.evidence}</p></details>
    </details>
    {!decision && <div className="button-row">
      <button type="button" className="quiet-button" onClick={() => setDecision("ignored")}>忽略</button>
      <button type="button" className="primary-button" onClick={() => setDecision("added")}>加入候选</button>
    </div>}
  </article>;
}

export function InternshipRadar({ snapshot }: { snapshot: RadarSnapshot }) {
  const p = snapshot.preferences ?? radarDefaults;
  const [directions, setDirections] = useState(() => savedChoices(p.direction, radarDirections, ["二级买方", "二级卖方", "投行"]));
  const [regions, setRegions] = useState(() => savedChoices(p.region, radarRegions, ["香港"]));
  const [types, setTypes] = useState(() => savedChoices(p.internshipType, radarTypes, radarTypes));
  const [periods, setPeriods] = useState(["7"]);
  const [source, setSource] = useState<RadarSource>(p.source ?? "all");
  const [openFilter, setOpenFilter] = useState<string | null>(null);
  const [pinnedFilter, setPinnedFilter] = useState<string | null>(null);
  const filtersRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const closeOutside = (event: PointerEvent) => {
      if (!filtersRef.current?.contains(event.target as Node)) { setOpenFilter(null); setPinnedFilter(null); }
    };
    document.addEventListener("pointerdown", closeOutside);
    return () => document.removeEventListener("pointerdown", closeOutside);
  }, []);
  function filterInteraction(name: string) {
    return {
      expanded: openFilter === name, pinned: pinnedFilter === name,
      onOpen: (pin: boolean) => { setOpenFilter(name); setPinnedFilter(current => pin ? name : current === name ? current : null); },
      onClose: () => { setOpenFilter(current => current === name ? null : current); setPinnedFilter(current => current === name ? null : current); },
    };
  }
  const [results, setResults] = useState<SampleRadarItem[] | null>(null);
  const [active, setActive] = useState("全部");
  const categories = ["全部", ...radarDirections.filter(category => directions.includes(category) || results?.some(item => item.category === category))];
  const selected = categories.includes(active) ? active : "全部";
  const shown = (results ?? []).filter(item => selected === "全部" || item.category === selected);
  const valid = directions.length > 0 && regions.length > 0 && types.length > 0;
  return <>
    <section className="panel radar-search-panel">
      <form className="workspace-form" data-demo-interactive onSubmit={event => {
        event.preventDefault();
        setResults(sampleRadarResults(new FormData(event.currentTarget)));
        setActive("全部");
        setOpenFilter(null);
        setPinnedFilter(null);
      }}>
        <div className="radar-filter-grid" ref={filtersRef}>
          <ChoiceGroup title="目标方向" name="direction" options={radarDirections} selected={directions} onChange={setDirections} tone="blue" {...filterInteraction("direction")} />
          <ChoiceGroup title="实习类型" name="internshipType" options={radarTypes} selected={types} onChange={setTypes} tone="green" {...filterInteraction("internshipType")} />
          <ChoiceGroup title="地区" name="region" options={radarRegions} selected={regions} onChange={setRegions} tone="sand" {...filterInteraction("region")} />
          <ChoiceGroup title="来源时间" name="publishedWithin" options={radarPeriods} selected={periods} onChange={setPeriods} tone="purple" {...filterInteraction("publishedWithin")} />
        </div>
        <div className="radar-search-footer"><fieldset className="radar-source-picker"><legend>搜索渠道</legend><div>{Object.entries(radarSourceOptions).map(([value,label]) =>
          <label key={value} className={source === value ? "is-selected" : ""}><input type="radio" name="source" value={value} checked={source === value} onChange={() => setSource(value as RadarSource)} />{label}</label>
        )}</div></fieldset><label className="radar-keywords">补充关键词（选填）<input name="keywords" defaultValue={p.keywords} maxLength={120} placeholder="例如：行业研究、AI" /></label>
        <SubmitButton className="primary-button" disabled={!valid}>发现实习</SubmitButton></div>
        <p className="radar-note">{valid ? "按选定条件模拟发现岗位。各渠道均返回合成来源样例。" : "每组请至少勾选一项。"}</p>
      </form>
      {results && <p role="status">{results.length ? "模拟发现完成，找到 " + results.length + " 个样例岗位。" : "当前条件没有匹配的样例。可改用「研究」或清空关键词。"}</p>}
    </section>
    <section className="workspace-section radar-results">
      <div className="radar-results-heading"><h2>发现结果</h2><span>{results?.length ?? 0} 条样例岗位</span></div>
      <div className="radar-bookmarks" aria-label="按目标方向查看">{categories.map(category =>
        <button type="button" key={category} aria-pressed={selected === category} className={selected === category ? "is-active" : ""} onClick={() => setActive(category)}>
          {category}<span>{(results ?? []).filter(item => category === "全部" || item.category === category).length}</span>
        </button>)}</div>
      <div className="radar-result-list">{shown.length ? shown.map(item => <DiscoveryCard key={item.id + item.discoveredAt} item={item} />) : <p className="empty-focus">{results ? "当前筛选暂无样例岗位。" : "点击「发现实习」查看样例岗位。"}</p>}</div>
    </section>
  </>;
}
