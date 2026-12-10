"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";

type Preview = { title: string; description: string; rows: [string, string][]; link?: string };
const eventName = "mfin-demo-feedback";

function previewFor(action: string, path: string): Preview {
  if (/每日发现/.test(action)) {
    return { title: "模拟每日发现已生成", description: "以下为按方向整理的两条合成机会。",
      rows: [["二级卖方", "远岬研究 · 海外 TMT 行业研究实习。优先核对到岗时间与估值建模要求。"],
        ["二级买方", "澄屿证券 · 科技投资研究实习。准备一页 AI 基础设施供需判断。"]], link: "/internships?tab=discover" };
  }
  if (/日报|周报|简报/.test(action) && /生成|制作/.test(action)) {
    return { title: action.includes("周报") ? "模拟周报已生成" : "模拟日报已生成",
      description: "这份样例汇总了演示工作区中的申请、邮件和行动。",
      rows: [["求职", "海岚资本已确认面试时间，下一步准备估值观点与同业对比。"],
        ["学业", "完成财务报表分析案例，小组讨论等待汇总。"], ["下一步", "核对重要邮件，预留 45 分钟准备行业研究面试。"]], link: "/review" };
  }
  if (/验证|登录/.test(action)) {
    return { title: "模拟身份验证通过", description: "演示会话已得到一次短期验证反馈。",
      rows: [["身份", "MFin 演示访客"], ["方式", action.includes("Google") ? "Google 授权样例" : "Passkey 验证样例"], ["有效期", "10 分钟（模拟）"]] };
  }
  if (/邮件原文/.test(action)) {
    return { title: "Gmail 原文预览 · 样例", description: "下面展示一封合成邮件的格式。",
      rows: [["主题", "面试时间确认"], ["正文", "您好，感谢申请股票研究实习。请确认能否参加 11 月 18 日 15:00 的线上交流，并准备一页行业观点。"]] };
  }
  if (/Google|Gmail|Calendar|同步|连接|授权日历|授权邮箱/.test(action) && !/AI|分析/.test(action)) {
    const calendar = /日历|Calendar|排期/.test(action) || path === "/calendar";
    if (/断开|暂停|撤销/.test(action)) {
      return { title: "模拟连接状态已更新", description: "此处预览暂停或断开后的状态。",
        rows: [["服务", calendar ? "Google Calendar" : "Gmail"], ["状态", /暂停/.test(action) ? "已暂停（模拟）" : "已断开（模拟）"]] };
    }
    const connecting = /连接|授权/.test(action) && !/断开|暂停|撤销/.test(action);
    return calendar ? {
      title: connecting ? "模拟 Google Calendar 授权完成" : "模拟日历同步完成",
      description: "以下为一次虚构的同步回执。现有日历仍显示演示日程。",
      rows: [["新增", "09:30 · 海外 TMT 研究简报复核"], ["更新", "15:00 · 海岚资本面试准备"], ["冲突", "0 项待处理"]], link: "/calendar",
    } : {
      title: connecting ? "模拟 Gmail 授权完成" : "模拟 Gmail 同步完成",
      description: "以下样例展示了新邮件如何进入分类收件箱。",
      rows: [["读取", "6 封样例邮件，其中 2 封需跟进"], ["求职", "海岚资本 · 面试时间确认"], ["学业", "MFin 课程办公室 · 作业截止提醒"]], link: "/inbox",
    };
  }
  if (/整理|分析|评估|评分|优化|生成|建议/.test(action)) {
    if (/简历|材料|上传/.test(action) || path === "/materials") {
      return { title: "模拟简历分析已完成", description: "样例简历的岗位匹配预览。",
        rows: [["匹配度", "82 / 100 · 示例分数"], ["已覆盖", "行业研究、估值分析、财务建模"], ["建议补充", "为研究结论补充数据来源，并量化你负责的工作。"]] };
    }
    if (/求职信|优化/.test(action)) {
      return { title: "模拟求职信优化已完成", description: "可用于体验优化结果的样例段落。",
        rows: [["优化版", "我希望申请海外 TMT 研究岗位。此前我跟踪过 AI 基础设施的资本开支和收入假设，并将财报证据整理为可复核的情景分析。"], ["改写重点", "先交代岗位动机，再给出一个与研究工作相关的项目。"]] };
    }
    if (path === "/inbox" || /邮件|整理/.test(action)) {
      return { title: "模拟邮件整理已完成", description: "样例整理结果已生成。",
        rows: [["分类", "求职 · 重要"], ["摘要", "招聘团队确认面试时间，需要回复是否可参加。"], ["建议行动", "核对时间，准备一页行业观点。"]] };
    }
    return { title: "模拟岗位分析已完成", description: "以海外 TMT 研究实习样例展示匹配分析。",
      rows: [["岗位重点", "追踪 AI 产业链、搭建财务模型、撰写研究纪要"], ["样例匹配", "估值分析与英文材料整理"], ["准备建议", "补充同业对比和一项有来源的盈利预测。"]] };
  }
  if (/上传|导入|添加材料/.test(action)) {
    return { title: "模拟材料读取完成", description: "公开演示载入现有的合成材料。",
      rows: [["文件", "MFin 研究与投资 · 样例简历"], ["状态", "结构已识别，可体验 AI 分析"]], link: "/materials" };
  }
  return { title: `${action || "工作区操作"} · 模拟回执`,
    description: "这项操作已完成预览。公开工作区的样例记录保留原值。", rows: [] };
}

export function showDemoFeedback(action: string) {
  window.dispatchEvent(new CustomEvent<Preview>(eventName, { detail: previewFor(action, window.location.pathname) }));
}

export function DemoButton({ children, className = "quiet-button", action }: { children: string; className?: string; action?: string }) {
  return <button type="button" className={className} onClick={() => showDemoFeedback(action ?? children)}>{children}</button>;
}

export function DemoFeedback() {
  const [feedback, setFeedback] = useState<{ preview: Preview; dialog?: Element }>();
  useEffect(() => {
    const receive = (event: Event) => setFeedback({
      preview: (event as CustomEvent<Preview>).detail,
      dialog: [...document.querySelectorAll("dialog[open]")].at(-1),
    });
    window.addEventListener(eventName, receive);
    const guardSubmission = (event: SubmitEvent) => {
      const form = event.target;
      if (!(form instanceof HTMLFormElement) || form.hasAttribute("data-demo-interactive") || form.method === "dialog" ||
        (form.method !== "post" && !form.getAttribute("action")?.startsWith("javascript:"))) return;
      event.preventDefault();
      event.stopPropagation();
      showDemoFeedback(event.submitter?.textContent?.trim() || form.querySelector('button[type="submit"]')?.textContent?.trim() || "工作区操作");
    };
    document.addEventListener("submit", guardSubmission, true);
    return () => {
      window.removeEventListener(eventName, receive);
      document.removeEventListener("submit", guardSubmission, true);
    };
  }, []);
  if (!feedback) return null;
  const { preview, dialog } = feedback;
  const content = <aside className="public-demo-feedback" aria-label="模拟结果">
    <button className="quiet-button feedback-close" type="button" aria-label="关闭模拟结果" onClick={() => setFeedback(undefined)}>×</button>
    <div role="status"><small>合成数据 · 模拟结果</small><h2>{preview.title}</h2><p>{preview.description}</p></div>
    {preview.rows.length > 0 && <dl>{preview.rows.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>}
    {preview.link && <a className="quiet-link" href={preview.link}>查看样例档案 →</a>}
  </aside>;
  return dialog?.isConnected ? createPortal(content, dialog) : content;
}
