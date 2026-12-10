"use client";

import { useQueryValue } from "@/lib/query";
import { useState } from "react";
import { sources, topics, type Topic } from "@/lib/demo-data";
import { evidenceFor } from "@/lib/workflows";
import { Heading } from "./heading";
import { useDemo } from "./workspace";

export function Workflow() {
  const { data, t, copy, update, announce } = useDemo();
  const [selectedTopic, setTopic] = useState<Topic | null>(null);
  const requested = useQueryValue("topic");
  const topic = selectedTopic ?? (requested === "cloud" || requested === "networking" ? requested : "compute");
  const available = sources.filter(source => source.topic === topic);
  const [chosen, setChosen] = useState<string[] | null>(null);
  const [draft, setDraft] = useState<string[] | null>(null);
  const [showSaved, setShowSaved] = useState(false);
  const selected = chosen ?? available.map(source => source.id);
  const saved = data.briefs[topic];
  const result = draft ?? (showSaved ? saved : undefined);
  const evidence = evidenceFor(topic, result ?? []);

  return <>
    <Heading title={t("Research brief workflow", "研究简报工作流")} description={t("Turn sample evidence into a traceable brief with a review step before saving.", "将模拟证据整理成可追溯的简报，并在保存前人工确认。")}>
      <span className="tag">{t("Simulated agent", "模拟 Agent")}</span>
    </Heading>
    <ol className="steps">
      <li><span>1</span>{t("Select evidence", "选择证据")}</li><li><span>2</span>{t("Review draft", "复核草稿")}</li><li><span>3</span>{t("Approve and save", "确认并保存")}</li>
    </ol>
    <div className="split-workspace">
      <section className="panel detail">
        <h2>{t("Brief inputs", "简报输入")}</h2>
        <label className="form-stack">{t("Coverage theme", "覆盖主题")}
          <select value={topic} onChange={event => { setTopic(event.target.value as Topic); setChosen(null); setDraft(null); setShowSaved(false); }}>
            {(Object.keys(topics) as Topic[]).map(key => <option value={key} key={key}>{copy(topics[key])}</option>)}
          </select>
        </label>
        <fieldset className="workflow-sources"><legend>{t("Source excerpts", "来源摘录")}</legend>
          {available.map(source => <label key={source.id}><input type="checkbox" checked={selected.includes(source.id)} onChange={event => {
            setChosen(event.target.checked ? [...selected, source.id] : selected.filter(id => id !== source.id));
            setDraft(null);
            setShowSaved(false);
          }} /><span><strong>{copy(source.title)}</strong><small>{copy(source.kind)}</small></span></label>)}
        </fieldset>
        <div className="detail-actions">
          <button className="button primary" type="button" disabled={selected.length === 0} onClick={() => { setDraft([...selected]); setShowSaved(false); }}>{t("Generate sample brief", "生成模拟简报")}</button>
          {saved && <button className="button" type="button" onClick={() => { setDraft(null); setShowSaved(true); }}>{t("Open saved brief", "查看已保存简报")}</button>}
        </div>
        <p className="method">{t("The draft assembles fixture text and follow-up questions locally. It makes no model or API calls.", "草稿在本地组合示例文本及跟进问题，不调用模型或 API。")}</p>
      </section>
      <section className="panel detail">
        <div className="detail-top"><h2>{t("Brief preview", "简报预览")}</h2><span className="tag">{draft ? t("Pending approval", "待确认") : showSaved && saved ? t("Saved", "已保存") : t("Awaiting draft", "待生成")}</span></div>
        {evidence.length > 0 ? <>
          <h3>{copy(topics[topic])} · {t("Coverage brief", "覆盖简报")}</h3>
          <ol className="brief-list">
            {evidence.map(source => <li key={source.id}>
              <a className="text-link" href={`/inbox/?source=${source.id}`}>{copy(source.title)}</a>
              <p>{copy(source.body)}</p>
              <p className="follow-up"><strong>{t("Follow-up", "跟进")}</strong> {copy(source.question)}</p>
            </li>)}
          </ol>
          {draft ? <button className="button primary" type="button" onClick={() => {
            update(value => ({ ...value, briefs: { ...value.briefs, [topic]: draft } }));
            setDraft(null);
            setShowSaved(true);
            announce(t("Source-linked brief saved.", "已保存关联来源的简报。"));
          }}>{t("Approve & save", "确认并保存")}</button> : <button className="button" type="button" onClick={() => {
            update(value => {
              const briefs = { ...value.briefs };
              delete briefs[topic];
              return { ...value, briefs };
            });
            setShowSaved(false);
            announce(t("Saved brief removed.", "已撤销保存的简报。"));
          }}>{t("Undo save", "撤销保存")}</button>}
        </> : <div className="inset"><p>{t("Select one or more source excerpts, then generate a sample brief. The preview will include the evidence and a follow-up for each source.", "选择一条或多条来源后生成模拟简报。预览将显示每条证据及其跟进问题。")}</p></div>}
      </section>
    </div>
  </>;
}
