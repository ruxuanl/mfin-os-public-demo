"use client";

import { useQueryValue } from "@/lib/query";
import { useState } from "react";
import { useDemo } from "./workspace";
import { Icon } from "./icon";
import { Research } from "./research";
import { Pipeline } from "./pipeline";
import { Workflow } from "./workflow";
import { Heading } from "./heading";
import { sources, tasks, topics } from "@/lib/demo-data";
import type { Section } from "@/lib/navigation";

function Today() {
  const { data, copy, t, update } = useDemo();
  const unread = sources.filter(source => !data.reviewed.includes(source.id));
  const open = data.pipeline.filter(item => !["candidate", "closed"].includes(item.stage));
  const next = [...open].filter(item => item.due).sort((a, b) => a.due.localeCompare(b.due))[0];
  return <>
    <section className="opening">
      <div className="opening-main">
        <span className="date"><Icon name="calendar" size={16} />{t("Friday, 11 Dec 2026 · Sample session", "2026 年 12 月 11 日，星期五 · 模拟会话")}</span>
        <h1>{t("Today’s workspace", "今日工作台")}</h1>
        <p>{t("Go from a TMT source note to a research thesis, a daily brief, and your next recruiting action.", "从一条 TMT 来源纪要出发，形成研究判断、生成简报，并推进下一步求职行动。")}</p>
        <div className="opening-actions">
          <a className="button primary" href="/research/">{t("Explore AI infrastructure", "查看 AI 基础设施研究")}<Icon name="arrow" size={15} /></a>
          <a className="button open-outline" href="/about/">{t("Project overview", "项目介绍")}</a>
        </div>
      </div>
      <div className="opening-aside">
        <p className="opening-aside-label">{t("Coverage focus", "覆盖重点")}</p>
        <strong>{t("AI infrastructure", "AI 基础设施")}</strong>
        <p>{t("Compute · Cloud · Networking", "算力 · 云平台 · 网络")}</p>
        <span className="opening-rule" />
        <p>{t("Sample figures and simulated integrations. Changes are saved in this browser.", "例示数值与模拟集成。操作保存在当前浏览器。")}</p>
      </div>
    </section>
    <div className="metrics" aria-label={t("Workspace snapshot", "工作区概览")}>
      <a href="/research/"><span>{t("Coverage themes", "覆盖主题")}</span><strong>{Object.keys(topics).length}</strong><small>{t("Compare FY27 scenarios", "比较 FY27 情景")}</small></a>
      <a href="/inbox/"><span>{t("Sources to review", "待复核来源")}</span><strong>{unread.length}</strong><small>{t("Filings, capex and channel notes", "财报、资本开支及渠道纪要")}</small></a>
      <a href="/internships/"><span>{t("Active opportunities", "在跟进岗位")}</span><strong>{open.length}</strong><small>{next ? t(`Next deadline · ${next.due}`, `最近截止 · ${next.due}`) : t("No upcoming deadline", "暂无后续截止日期")}</small></a>
    </div>
    <div className="two-columns">
      <section className="panel">
        <div className="panel-header"><div><h2>{t("Action plan", "行动计划")}</h2><p>{t("Sample calendar · Hong Kong time", "模拟日程 · 香港时间")}</p></div>
          <span className="tag">{data.completed.length}/{tasks.length} {t("done", "已完成")}</span>
        </div>
        <ul className="rows">
          {tasks.map(task => {
            const done = data.completed.includes(task.id);
            const title = copy(task.title);
            return <li className="action-row" key={task.id}>
              <time>{task.time}</time>
              <a href={task.route}><strong>{title}</strong><small>{copy(task.detail)}</small></a>
              <label className="check-control"><input aria-label={t(`Complete ${title}`, `完成${title}`)} type="checkbox" checked={done} onChange={() => update(value => ({ ...value, completed: done ? value.completed.filter(id => id !== task.id) : [...value.completed, task.id] }))} /></label>
            </li>;
          })}
        </ul>
      </section>
      <section className="panel">
        <div className="panel-header"><div><h2>{t("Source queue", "来源队列")}</h2><p>{t("Latest research inputs", "最新研究输入")}</p></div>
          <a href="/inbox/" className="text-link">{t("Open inbox", "打开收件箱")}<Icon name="arrow" size={14} /></a>
        </div>
        <ul className="rows">
          {unread.slice(0, 3).map(source => <li className="source-row" key={source.id}>
            <span className="source-icon"><Icon name="file" size={17} /></span>
            <a href={`/inbox/?source=${source.id}`}><strong>{copy(source.title)}</strong><small>{copy(source.kind)}</small></a>
          </li>)}
          {unread.length === 0 && <li className="empty">{t("All sample sources reviewed.", "所有模拟来源均已复核。")}</li>}
        </ul>
      </section>
    </div>
  </>;
}

function Inbox() {
  const { data, t, copy, update } = useDemo();
  const [query, search] = useState("");
  const [filter, setFilter] = useState("all");
  const sourceId = useQueryValue("source");
  const [selection, select] = useState<string | null>(null);
  const list = sources.filter(source => {
    const reviewed = data.reviewed.includes(source.id);
    const matches = filter === "all" || (filter === "reviewed" ? reviewed : !reviewed);
    return matches && [source.title, source.kind, source.body, topics[source.topic]].flat().join(" ").toLowerCase().includes(query.trim().toLowerCase());
  });
  const selected = list.find(source => source.id === (selection ?? sourceId)) ?? list[0];
  const reviewed = selected && data.reviewed.includes(selected.id);
  return <>
    <Heading title={t("Source inbox", "来源收件箱")} description={t("Review simulated earnings excerpts, channel notes, and operating updates.", "复核模拟财报摘录、渠道纪要和经营更新。")} />
    <div className="toolbar">
      <label className="search"><Icon name="search" size={18} /><input aria-label={t("Search sources", "搜索来源")} placeholder={t("Search sources…", "搜索来源…")} value={query} onChange={event => search(event.target.value)} /></label>
      <div className="segment" role="group" aria-label={t("Review filter", "复核筛选")}>
        {[["all", t("All", "全部")], ["unread", t("To review", "待复核")], ["reviewed", t("Reviewed", "已复核")]].map(([id, label]) =>
          <button type="button" key={id} aria-pressed={filter === id} onClick={() => setFilter(id)}>{label}</button>)}
      </div>
    </div>
    <div className="split-workspace">
      <section className="panel">
        <div className="panel-header"><h2>{t("Sources", "来源")}</h2><span className="tag">{list.length}</span></div>
        <ul className="choice-list">
          {list.map(source => <li key={source.id}><button type="button" aria-pressed={source.id === selected?.id} onClick={() => select(source.id)}>
            <span><strong>{copy(source.title)}</strong><small>{copy(source.kind)} · {source.date}</small></span>
            {!data.reviewed.includes(source.id) && <span className="unread" aria-label={t("To review", "待复核")} />}
          </button></li>)}
        </ul>
        {!list.length && <p className="empty">{t("No sources match your filters.", "没有匹配筛选条件的来源。")}</p>}
      </section>
      <section className="panel detail">
        {selected ? <>
          <div className="tag-row"><span className="tag">{copy(topics[selected.topic])}</span><span className="tag">{t("Simulated source", "模拟来源")}</span></div>
          <h2>{copy(selected.title)}</h2>
          <p className="meta">{selected.date}, 2026 · {copy(selected.kind)}</p>
          <p>{copy(selected.body)}</p>
          <div className="inset"><strong>{t("Research follow-up", "研究跟进")}</strong><p>{copy(selected.question)}</p></div>
          <div className="detail-actions">
            <button className="button primary" type="button" onClick={() => update(value => ({ ...value, reviewed: reviewed ? value.reviewed.filter(id => id !== selected.id) : [...value.reviewed, selected.id] }))}>{reviewed ? t("Move to review", "移回待复核") : t("Mark reviewed", "标记已复核")}</button>
            <a className="button" href={`/review/?topic=${selected.topic}`}>{t("Open brief workflow", "打开简报工作流")}</a>
          </div>
        </> : <p className="empty">{t("Adjust the filters to read a source.", "调整筛选条件以查看来源。")}</p>}
      </section>
    </div>
  </>;
}

function About() {
  const { t } = useDemo();
  return <>
    <Heading title={t("About MFin OS", "关于 MFin OS")} description={t("A personal workspace for evidence, decisions, and follow-through.", "将证据、决策与后续行动放在一起的个人工作台。")} />
    <article className="panel prose">
      <h2>{t("The problem", "产品解决的问题")}</h2>
      <p>{t("Research notes, application deadlines, and recurring reviews arrive through different channels. MFin OS brings them into a daily workspace where an input can become a decision or a task that can be traced back to its source.", "研究纪要、求职截止日期和定期复盘来自不同渠道。MFin OS 将它们汇入每日工作台，让信息变成有来源可追溯的判断和任务。")}</p>
      <h2>{t("What you can try", "可以体验的功能")}</h2>
      <p>{t("Compare quarterly scenarios for three fictional companies, review source excerpts, turn a sample JD into a candidate record, and approve or undo a source-linked brief draft. The TMT scenario panel was added to this public edition.", "比较三家虚构公司的季度情景，复核来源纪要，将模拟岗位描述转成候选记录，并确认或撤销关联来源的简报草稿。TMT 情景面板为公开版新增。")}</p>
      <h2>{t("Architecture and isolation", "架构与隔离")}</h2>
      <p>{t("The personal project uses Next.js, React, TypeScript, Supabase/PostgreSQL and authorized Google integrations. This edition reuses the App Router structure, visual tokens, icons and JD parser. Next.js exports static pages. React handles interactions using synthetic fixtures and browser-local storage.", "个人版本使用 Next.js、React、TypeScript、Supabase/PostgreSQL 及经授权的 Google 集成。公开版复用 App Router 结构、视觉变量、图标和岗位描述解析器，由 Next.js 导出静态页面，React 使用合成数据与浏览器本地存储处理交互。")}</p>
      <h2>{t("Automation and human review", "自动化与人工复核")}</h2>
      <p>{t("The workflow selects source records, assembles a draft from their sample text and follow-up questions, and waits for approval before saving. Saved briefs keep their source references and can be undone. This is a deterministic simulation of an agent workflow. Model inference, OAuth, delivery and scheduled jobs are absent from this edition.", "工作流选择来源记录，根据模拟摘要及跟进问题生成草稿，确认后才保存。已保存简报保留来源引用并支持撤销。这是 Agent 工作流的确定性模拟。公开版没有模型推理、OAuth、对外发送或定时任务。")}</p>
      <h2>{t("AI-assisted development and next steps", "AI 辅助开发与后续方向")}</h2>
      <p>{t("OpenAI Codex was used to inspect the repository, build the public edition, and verify the release workflow. The development process followed the existing product rules on source attribution and explicit approval. Future work could evaluate draft quality on a labeled synthetic benchmark and add versioned exports for research scenarios.", "本次公开版使用 OpenAI Codex 检查仓库、开发并验证发布流程。开发沿用了现有产品关于来源追溯和显式确认的规则。后续可以用带标注的合成样本评估草稿质量，并为研究情景增加可版本化的导出。")}</p>
    </article>
  </>;
}

const views = { "": Today, research: Research, inbox: Inbox, internships: Pipeline, review: Workflow, about: About };

export function SectionView({ section }: { section: Section }) {
  const View = views[section];
  return <View />;
}
