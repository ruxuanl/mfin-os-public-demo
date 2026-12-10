"use client";

import { useState } from "react";
import { bi, radarResults, sampleJd, stages, type Opportunity, type Stage } from "@/lib/demo-data";
import { maxInternshipJdLength, parseInternshipJd, type InternshipJdExtraction } from "@/lib/jd-parser";
import { Heading } from "./heading";
import { Icon } from "./icon";
import { useDemo } from "./workspace";

const stageKeys = Object.keys(stages) as Stage[];

export function Pipeline() {
  const { data, update, t, copy, announce } = useDemo();
  const [query, setQuery] = useState("");
  const [stage, setStage] = useState("all");
  const [track, setTrack] = useState<Opportunity["track"]>("internship");
  const [selectedId, setSelectedId] = useState("");
  const [importing, setImporting] = useState(false);
  const [scanning, setScanning] = useState(false);
  const filtered = data.pipeline.filter(item => item.track === track && (stage === "all" || item.stage === stage)
    && [item.firm, item.role, item.place].flat().join(" ").toLowerCase().includes(query.trim().toLowerCase()));
  const selected = filtered.find(item => item.id === selectedId) ?? filtered[0];
  function saveCandidate(item: Opportunity) {
    update(value => value.pipeline.some(record => record.id === item.id) ? value : { ...value, pipeline: [item, ...value.pipeline] });
    setSelectedId(item.id);
    setTrack(item.track);
    setQuery("");
    setStage("all");
    setImporting(false);
    setScanning(false);
    announce(t("Saved to the candidate pool.", "已保存至候选池。"));
  }
  return <>
    <Heading title={t("Recruiting pipeline", "求职管理")} description={t("Review candidates, track deadlines, and keep internship and graduate searches separate.", "复核候选岗位、跟踪截止日期，并分别管理实习与校招。")}>
      <div className="heading-actions">
        <button type="button" className="button" onClick={() => { setScanning(value => !value); setImporting(false); }} aria-expanded={scanning}>{scanning ? t("Close radar", "关闭雷达") : t("Sample radar", "模拟岗位雷达")}</button>
        <button type="button" className="button primary" onClick={() => { setImporting(value => !value); setScanning(false); }} aria-expanded={importing}>{importing ? t("Close import", "关闭导入") : t("Import a JD", "导入岗位描述")}</button>
      </div>
    </Heading>
    {importing && <Import roleTrack={track} onImport={saveCandidate} />}
    {scanning && <section className="panel detail import-panel">
      <h2>{t("Sample internship radar", "模拟实习雷达")}</h2>
      <p>{t("Review fictional search results and save relevant roles to the candidate pool.", "复核虚构的检索结果，将相关岗位保存至候选池。")}</p>
      <ul className="rows">
        {radarResults.map(({ evidence, ...item }) => {
          const saved = data.pipeline.some(record => record.id === item.id);
          return <li className="radar-row" key={item.id}>
            <div><strong>{copy(item.role)}</strong><small>{copy(item.firm)} · {copy(item.place)} · {item.due}</small><p>{copy(evidence)}</p></div>
            <button type="button" className="button" disabled={saved} onClick={() => saveCandidate(item)}>{saved ? t("In candidate pool", "已在候选池") : t("Add candidate", "加入候选池")}</button>
          </li>;
        })}
      </ul>
    </section>}
    <div className="toolbar">
      <div className="segment" role="group" aria-label={t("Recruiting track", "求职类别")}>
        <button type="button" aria-pressed={track === "internship"} onClick={() => setTrack("internship")}>{t("Internships", "实习")}</button>
        <button type="button" aria-pressed={track === "graduate"} onClick={() => setTrack("graduate")}>{t("Graduate roles", "校招")}</button>
      </div>
      <label className="search"><Icon name="search" size={18} /><input aria-label={t("Search opportunities", "搜索岗位")} placeholder={t("Search roles, firms, locations…", "搜索岗位、公司、地点…")} value={query} onChange={event => setQuery(event.target.value)} /></label>
      <select aria-label={t("Filter by stage", "按阶段筛选")} value={stage} onChange={event => setStage(event.target.value)}><option value="all">{t("All stages", "全部阶段")}</option>{stageKeys.map(key => <option key={key} value={key}>{copy(stages[key])}</option>)}</select>
    </div>
    <div className="split-workspace">
      <section className="panel">
        <div className="panel-header"><h2>{t("Opportunities", "岗位")}</h2><span className="tag">{filtered.length}</span></div>
        <ul className="choice-list">
          {filtered.map(item => <li key={item.id}><button type="button" aria-pressed={item.id === selected?.id} onClick={() => setSelectedId(item.id)}>
            <span><strong>{copy(item.role)}</strong><small>{copy(item.firm)} · {copy(item.place)}</small></span>
            <span className={`tag stage-${item.stage}`}>{copy(stages[item.stage])}</span>
          </button></li>)}
        </ul>
        {!filtered.length && <p className="empty">{t("No roles match your filters.", "没有匹配筛选条件的岗位。")}</p>}
      </section>
      <section className="panel detail">
        {selected ? <OpportunityDetail key={selected.id} item={selected} /> : <p className="empty">{t("Adjust the filters to open a role.", "调整筛选条件以查看岗位。")}</p>}
      </section>
    </div>
  </>;
}

function OpportunityDetail({ item }: { item: Opportunity }) {
  const { update, t, copy, announce } = useDemo();
  return <>
    <span className="tag">{t("Demo record", "演示记录")}</span>
    <h2>{copy(item.role)}</h2>
    <p className="meta">{copy(item.firm)} · {copy(item.place)}</p>
    <form className="form-stack" onSubmit={event => {
      event.preventDefault();
      const form = new FormData(event.currentTarget);
      const stage = form.get("stage") as Stage;
      const due = String(form.get("due") ?? "");
      const note = String(form.get("note") ?? "").trim();
      update(value => ({ ...value, pipeline: value.pipeline.map(record => record.id === item.id ? { ...record, stage, due, note } : record) }));
      announce(t("Opportunity updated.", "岗位已更新。"));
    }}>
      <div className="form-grid">
        <label>{t("Stage", "阶段")}<select name="stage" defaultValue={item.stage}>{stageKeys.map(stage => <option key={stage} value={stage}>{copy(stages[stage])}</option>)}</select></label>
        <label>{t("Deadline", "截止日期")}<input name="due" type="date" defaultValue={item.due} /></label>
      </div>
      <label>{t("Follow-up note", "跟进备注")}<textarea name="note" rows={4} maxLength={1200} defaultValue={item.note} placeholder={t("Add the next action or interview preparation notes.", "记录下一步行动或面试准备。")} /></label>
      <button className="button primary" type="submit">{t("Save changes", "保存修改")}</button>
    </form>
    <p className="method">{t("Status changes update only this sample record. The workspace never submits applications.", "阶段变更仅更新当前演示记录。本工作台不会提交申请。")}</p>
  </>;
}

function Import({ roleTrack, onImport }: { roleTrack: Opportunity["track"]; onImport: (item: Opportunity) => void }) {
  const { t, copy } = useDemo();
  const [input, setInput] = useState("");
  const [parsed, setParsed] = useState<InternshipJdExtraction | null>(null);
  return <section className="panel detail import-panel">
    <h2>{t("Review a JD before saving", "保存前复核岗位描述")}</h2>
    <p>{t("Use the fictional sample or paste synthetic text. The original rule-based parser runs in this browser.", "可使用虚构样例或粘贴合成文本。原项目的规则解析器在本浏览器运行。")}</p>
    <label className="form-stack">{t("Job description", "岗位描述")}
      <textarea rows={4} value={input} maxLength={maxInternshipJdLength} onChange={event => { setInput(event.target.value); setParsed(null); }} />
    </label>
    <div className="detail-actions">
      <button className="button" type="button" onClick={() => { setInput(copy(sampleJd)); setParsed(null); }}>{t("Load sample JD", "载入模拟 JD")}</button>
      <button className="button primary" type="button" disabled={!input.trim()} onClick={() => setParsed(parseInternshipJd(input, "2026-12-11"))}>{t("Extract fields", "提取字段")}</button>
    </div>
    {parsed && <form className="form-stack extract-form" onSubmit={event => {
      event.preventDefault();
      const values = new FormData(event.currentTarget);
      const firm = String(values.get("firm") ?? "").trim();
      const role = String(values.get("role") ?? "").trim();
      const place = String(values.get("place") ?? "").trim();
      if (!firm || !role) return;
      onImport({ id: crypto.randomUUID(), firm: bi(firm, firm), role: bi(role, role), place: place ? bi(place, place) : bi("Unspecified", "待确认"),
        track: roleTrack, due: String(values.get("due") ?? ""), stage: "candidate", note: String(values.get("note") ?? "").trim() });
    }}>
      <h3>{t("Confirm extracted fields", "确认提取字段")}</h3>
      <p className="method">{t("Check the result and fill any missing details before saving.", "请核对结果，并在保存前补齐缺失信息。")}</p>
      <div className="form-grid">
        <label>{t("Firm", "公司")}<input name="firm" required maxLength={160} pattern=".*\S.*" defaultValue={parsed.company ?? ""} /></label>
        <label>{t("Role", "岗位")}<input name="role" required maxLength={160} pattern=".*\S.*" defaultValue={parsed.roleTitle ?? ""} /></label>
        <label>{t("Location", "地点")}<input name="place" maxLength={100} defaultValue={parsed.location ?? ""} /></label>
        <label>{t("Deadline", "截止日期")}<input name="due" type="date" defaultValue={parsed.deadline ?? ""} /></label>
      </div>
      <label>{t("Review notes", "复核备注")}<textarea name="note" rows={3} maxLength={1200} defaultValue={[parsed.responsibilities, parsed.requirements].filter(Boolean).join("\n\n").slice(0, 1200)} /></label>
      <button className="button primary" type="submit">{t("Save candidate", "保存候选")}</button>
    </form>}
  </section>;
}
