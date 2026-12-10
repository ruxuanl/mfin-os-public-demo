import type { RadarItem } from "./radar-model";
import { radarDirections, radarRegions, radarTypes } from "./radar-model";
import { radarSourceOptions } from "./radar-sources";

export type SampleRadarItem = RadarItem & { id: string; discoveredAt: string; sampleChannel: string };
const firms = ["澄屿证券", "远岬研究", "星原投资"];
const roles: Record<string, string> = {
  二级买方: "科技投资研究", 二级卖方: "海外 TMT 行业研究", 投行: "科技与并购",
  PEVC: "成长期投资", 其他: "策略与数据分析",
};

export function sampleRadarResults(form: FormData, now = new Date()): SampleRadarItem[] {
  const directions = form.getAll("direction").map(String).filter(value => radarDirections.includes(value));
  const regions = form.getAll("region").map(String).filter(value => radarRegions.includes(value));
  const types = form.getAll("internshipType").map(String).filter(value => radarTypes.includes(value));
  if (!directions.length || !regions.length || !types.length) return [];
  const keyword = String(form.get("keywords") ?? "").trim().toLowerCase();
  const requested = String(form.get("source") ?? "all");
  const source = Object.hasOwn(radarSourceOptions, requested) ? requested as keyof typeof radarSourceOptions : "all";
  const channels = source === "all" ? ["招聘网站", "公众号", "LEADERSHIP 表格"] : [radarSourceOptions[source]];
  const observed = now.toISOString();
  const days = Number(form.get("publishedWithin") ?? "7");
  return directions.flatMap((category, index) => regions.map((location, regionIndex) => {
    const sequence = index + regionIndex;
    const age = sequence % 3 * 2;
    const published = new Date(now.getTime() + 8 * 3_600_000 - age * 86_400_000).toISOString().slice(0, 10);
    const company = firms[sequence % firms.length];
    const role = roles[category] ?? `${category}研究`;
    const title = `${company} · ${role}${types[sequence % types.length]}实习生`;
    const jdSummary = "跟踪海外科技公司和 AI 基础设施，更新行业数据及可比公司表，协助整理财报纪要和研究简报。";
    const sampleChannel = channels[sequence % channels.length];
    const id = `sample-${index}-${regionIndex}`;
    return {
      id, title, company, location, category, jdSummary, sampleChannel,
      evidence: `渠道：${sampleChannel}样例\n地点：${location}\n职责：${jdSummary}\n任职要求：熟悉财务分析，能够用 Excel 整理财报与行业数据。\n投递方式：虚构岗位，仅用于展示候选流程。`,
      url: `https://example.invalid/jobs/${id}`, deadline: null, evidenceKind: "page_text" as const,
      kind: "job" as const, isRecruiting: true, publishedAt: published, discoveredAt: observed, age,
      reason: "匹配演示筛选条件", warning: "合成数据，无真实招聘或投递入口。",
    };
  })).filter(item => item.age < days && (!keyword || keyword.split(/[\s、,，]+/).every(term =>
    `${item.title} ${item.location} ${item.evidence}`.toLowerCase().includes(term)))).slice(0, 12);
}
