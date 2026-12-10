"use client";

import { useState } from "react";
import { coverage, scenario, sources, topics, type Topic } from "@/lib/demo-data";
import { Heading } from "./heading";
import { Icon } from "./icon";
import { useDemo } from "./workspace";

const topicKeys = Object.keys(topics) as Topic[];
const quarters = ["Q1", "Q2", "Q3", "Q4"];
const cases = [-15, 0, 15];
const signed = (number: number) => `${number > 0 ? "+" : ""}${number.toFixed(1)}%`;

export function Research() {
  const { data, t, copy, update, announce } = useDemo();
  const [topic, setTopic] = useState<Topic>("compute");
  const [adjustment, setAdjustment] = useState(0);
  const [quarter, setQuarter] = useState(3);
  const [noteDraft, setNoteDraft] = useState<string>();
  const item = coverage[topic];
  const { adjusted, total, growth } = scenario(topic, adjustment);
  const maximum = Math.ceil(Math.max(...item.actual, ...scenario(topic, 15).adjusted) / 4) * 4;
  const linked = sources.filter(source => source.topic === topic);
  return <>
    <Heading title={t("AI infrastructure coverage", "AI 基础设施覆盖")} description={t("Compare quarterly scenarios and trace model assumptions back to sample sources.", "比较季度情景，并将模型假设追溯至模拟来源。")}>
      <span className="tag">{t("Illustrative model", "示例模型")}</span>
    </Heading>
    <div className="toolbar"><div className="segment" role="group" aria-label={t("Coverage theme", "覆盖主题")}>
      {topicKeys.map(key => <button key={key} type="button" aria-pressed={key === topic} onClick={() => {
        if (key !== topic) { setTopic(key); setNoteDraft(undefined); }
      }}>{copy(topics[key])}</button>)}
    </div></div>
    <div className="chart-layout">
      <section className="panel model-panel">
        <div className="model-head">
          <div><h2>{item.name}</h2><p>{copy(item.unit)}</p></div>
          <div className="segment scenario" role="group" aria-label={t("FY27 scenario", "FY27 情景")}>
            {cases.map((value, index) => <button type="button" key={value} aria-pressed={value === adjustment} onClick={() => setAdjustment(value)}>
              {[t("Bear", "下行"), t("Base", "基准"), t("Bull", "上行")][index]}
            </button>)}
          </div>
        </div>
        <dl className="model-metrics">
          <div><dt>{t("FY27 total", "FY27 合计")}</dt><dd>${total.toFixed(2)}bn</dd></div>
          <div><dt>{t("FY27 growth", "FY27 同比")}</dt><dd>{signed(growth)}</dd></div>
          <div><dt>{t("vs. base case", "较基准情景")}</dt><dd>{adjustment === 0 ? "0%" : signed(adjustment)}</dd></div>
        </dl>
        <div className="legend"><span><i className="historic" />{t("FY26 sample", "FY26 模拟值")}</span><span><i className="forecast" />{t("FY27 scenario", "FY27 情景值")}</span></div>
        <div className="chart">
          <div className="axis" aria-hidden="true">{[1, .75, .5, .25, 0].map(fraction => <span key={fraction}>{(maximum * fraction).toFixed(0)}</span>)}</div>
          <div className="bar-area">
            <div className="grid-lines" aria-hidden="true">{[0, 1, 2, 3, 4].map(line => <span key={line} />)}</div>
            {quarters.map((label, index) => <button type="button" className="quarter" key={label} aria-pressed={quarter === index} onClick={() => setQuarter(index)}
              aria-label={`${label}: FY26 ${item.actual[index]}bn, FY27 ${adjusted[index]}bn`}>
              <span className="bar-pair" aria-hidden="true"><i className="historic" style={{ height: `${item.actual[index] / maximum * 100}%` }} /><i className="forecast" style={{ height: `${adjusted[index] / maximum * 100}%` }} /></span>
              <span>{label}</span>
            </button>)}
          </div>
        </div>
        <div className="chart-readout" aria-live="polite"><strong>{quarters[quarter]}</strong><span>FY26 <b>${item.actual[quarter].toFixed(2)}bn</b></span><span>FY27 <b>${adjusted[quarter].toFixed(2)}bn</b></span><span>{signed((adjusted[quarter] / item.actual[quarter] - 1) * 100)} {t("YoY", "同比")}</span></div>
        <p className="method">{t("Bear and bull cases adjust each FY27 base quarter by −15% and +15%. Growth uses the four FY26 sample quarters.", "下行与上行情景分别将 FY27 各季度基准值调整 −15% 与 +15%，同比增长基于 FY26 四个模拟季度。")}</p>
      </section>
      <div className="panel-stack">
        <section className="panel detail">
          <h2>{t("Evidence to track", "证据与跟进")}</h2>
          <p className="meta">{t("Key sensitivity", "关键敏感指标")}</p>
          <p>{copy(item.risk)}</p>
          <ul className="rows evidence-links">{linked.map(source => <li key={source.id}><a href={`/inbox/?source=${source.id}`}><strong>{copy(source.title)}</strong><Icon name="arrow" size={15} /></a></li>)}</ul>
        </section>
        <section className="panel detail">
          <h2>{t("Thesis note", "研究观点")}</h2>
          <form className="form-stack" key={topic} onSubmit={event => {
            event.preventDefault();
            const note = String(new FormData(event.currentTarget).get("note") ?? "").trim();
            update(value => ({ ...value, notes: { ...value.notes, [topic]: note } }));
            setNoteDraft(undefined);
            announce(t("Thesis note saved.", "研究观点已保存。"));
          }}>
            <label className="sr-only" htmlFor="thesis">{t("Thesis note", "研究观点")}</label>
            <textarea id="thesis" name="note" maxLength={1200} rows={4} value={noteDraft ?? data.notes[topic] ?? ""}
              onChange={event => setNoteDraft(event.target.value)} placeholder={t("What would confirm or challenge this view?", "哪些信息会证实或挑战这一观点？")} />
            <button type="submit" className="button">{t("Save note", "保存观点")}</button>
          </form>
        </section>
      </div>
    </div>
  </>;
}
