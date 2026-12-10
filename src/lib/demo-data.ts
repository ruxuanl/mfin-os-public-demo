export type Lang = "en" | "zh";
export type Copy = readonly [string, string];
export const bi = (en: string, zh: string): Copy => [en, zh];
export const local = (text: Copy, lang: Lang) => text[lang === "zh" ? 1 : 0];

export const topics = {
  compute: bi("AI compute", "AI 算力"),
  cloud: bi("Cloud platforms", "云平台"),
  networking: bi("AI networking", "AI 网络"),
};

export type Topic = keyof typeof topics;

export const sources = [
  { id: "s1", topic: "compute", kind: bi("Earnings excerpt", "财报摘录"), date: "Dec 10",
    title: bi("Aster Compute raises accelerator shipments outlook", "Aster Compute 上调加速器出货展望"),
    body: bi("Aster now models 1.18 million accelerator units versus 1.07 million previously. Management attributes the revision to packaging yields improving from 82% to 88%. Gross margin guidance is unchanged at 65–67%.", "Aster 的加速器出货预测由 107 万件上调至 118 万件。管理层将调整归因于封装良率从 82% 升至 88%。毛利率指引维持 65%–67%。"),
    question: bi("Check if unit growth translates to gross profit as product mix shifts.", "检验产品组合变化后，销量增长能否转化为毛利增长。") },
  { id: "s2", topic: "cloud", kind: bi("Capex update", "资本开支更新"), date: "Dec 09",
    title: bi("Meridian Cloud lifts FY27 infrastructure budget", "Meridian Cloud 上调 FY27 基础设施预算"),
    body: bi("FY27 infrastructure capex rises to $34bn from $30bn. Management earmarks about 65% of the incremental $4bn for compute and the balance for networking and power. Depreciation starts when assets enter service.", "FY27 基础设施资本开支从 300 亿美元升至 340 亿美元。管理层预计新增 40 亿美元中的约 65% 用于算力，其余用于网络和电力。资产投用时开始计提折旧。"),
    question: bi("Model the quarter in which depreciation begins to offset revenue growth.", "测算折旧开始抵消收入增长的季度。") },
  { id: "s3", topic: "networking", kind: bi("Channel note", "渠道纪要"), date: "Dec 08",
    title: bi("800G orders accelerate ahead of cluster build-outs", "集群建设前夕，800G 订单提速"),
    body: bi("The simulated channel sample moves from 260,000 to 310,000 800G modules in the next quarter. Lead times improve from 14 weeks to 11 weeks. Orders may include inventory replenishment.", "模拟渠道样本的下季度 800G 模块订单从 26 万件升至 31 万件，交付周期从 14 周缩短至 11 周。订单可能包含渠道补库。"),
    question: bi("Validate end demand against shipments and channel inventory.", "结合出货和渠道库存，验证终端需求。") },
  { id: "s4", topic: "compute", kind: bi("Supply-chain note", "供应链纪要"), date: "Dec 07",
    title: bi("Packaging capacity expands, with qualification risk", "先进封装扩产，仍有认证风险"),
    body: bi("A fictional supplier plans a 15% sequential increase in qualified capacity. In the downside case, customer qualification slips by one quarter and only half the incremental capacity ships on schedule.", "一家虚构供应商计划将认证产能环比提高 15%。在下行情景，客户认证推迟一个季度，新增产能只有一半按计划出货。"),
    question: bi("Stress-test when the new capacity can enter the shipment model.", "压力测试新增产能何时可计入出货模型。") },
  { id: "s5", topic: "cloud", kind: bi("Operating update", "经营更新"), date: "Dec 05",
    title: bi("Meridian Cloud reports stronger accelerator utilization", "Meridian Cloud 披露加速器利用率改善"),
    body: bi("Cluster utilization improves from 68% to 74%, while billed hours per deployed accelerator rise 8% sequentially. The sample revenue model holds unit prices flat.", "集群利用率由 68% 提高至 74%，已部署加速器的计费时长环比增长 8%。模拟收入模型保持单价不变。"),
    question: bi("Separate volume and pricing when reconciling cloud revenue.", "拆分用量和价格因素，核对云业务收入。") },
  { id: "s6", topic: "networking", kind: bi("Vendor briefing", "供应商简报"), date: "Dec 04",
    title: bi("Fabric upgrade shifts the product mix to higher speeds", "网络升级带动产品组合向高速迁移"),
    body: bi("The simulated vendor expects the share of 800G and above to reach 46% of unit shipments, up from 38%. The modeled blended ASP rises 4% with mix as the only driver.", "模拟供应商预计 800G 及以上产品的出货占比从 38% 升至 46%。仅考虑组合变化时，模型混合平均售价提高 4%。"),
    question: bi("Check whether incremental margin survives component sourcing costs.", "检验扣除元器件采购成本后，增量利润率能否维持。") },
] satisfies { id: string; topic: Topic; kind: Copy; date: string; title: Copy; body: Copy; question: Copy }[];

export const stages = {
  candidate: bi("Candidate", "候选"),
  tracking: bi("Tracking", "跟踪中"),
  applied: bi("Applied", "已投递"),
  interview: bi("Interview", "面试"),
  closed: bi("Closed", "已归档"),
};

export type Stage = keyof typeof stages;
export type Opportunity = { id: string; firm: Copy; role: Copy; place: Copy; track: "internship" | "graduate";
  due: string; stage: Stage; note: string };

export const opportunities: Opportunity[] = [
  { id: "o1", firm: bi("Northbank Securities", "北岸证券"), role: bi("Global TMT Equity Research Intern", "海外 TMT 行业研究实习生"), place: bi("Hong Kong", "香港"), track: "internship", due: "2026-12-16", stage: "interview", note: "" },
  { id: "o2", firm: bi("Harbourline Capital", "港线资本"), role: bi("AI Infrastructure Research Intern", "AI 基础设施研究实习生"), place: bi("Shanghai", "上海"), track: "internship", due: "2026-12-19", stage: "tracking", note: "" },
  { id: "o3", firm: bi("Westbridge Research", "西桥研究"), role: bi("Semiconductor Research Intern", "半导体研究实习生"), place: bi("Hong Kong", "香港"), track: "internship", due: "2026-12-22", stage: "candidate", note: "" },
  { id: "o4", firm: bi("Kingswell Analytics", "金衡研究"), role: bi("Technology Strategy Intern", "科技策略实习生"), place: bi("Singapore", "新加坡"), track: "internship", due: "2026-12-23", stage: "applied", note: "" },
  { id: "o5", firm: bi("Orchard Ridge Partners", "果岭投资"), role: bi("Graduate Investment Analyst", "投资分析师校招"), place: bi("Singapore", "新加坡"), track: "graduate", due: "2026-12-27", stage: "candidate", note: "" },
  { id: "o6", firm: bi("Silver Quay Markets", "银湾金融"), role: bi("Global Markets Graduate Analyst", "全球市场分析师校招"), place: bi("Hong Kong", "香港"), track: "graduate", due: "2027-01-08", stage: "tracking", note: "" },
];

export const radarResults: (Opportunity & { evidence: Copy })[] = [
  { id: "radar-1", firm: bi("Pine Harbour Research", "松港研究"), role: bi("Cloud Platforms Research Intern", "云平台研究实习生"), place: bi("Hong Kong", "香港"), track: "internship", due: "2027-01-12", stage: "candidate", note: "",
    evidence: bi("Sample listing · Coverage includes cloud utilization, capital expenditure and earnings models.", "模拟招聘公告 · 工作覆盖云资源利用率、资本开支和盈利模型。") },
  { id: "radar-2", firm: bi("Summit Lantern Securities", "峰灯证券"), role: bi("AI Networking Research Intern", "AI 网络行业研究实习生"), place: bi("Singapore", "新加坡"), track: "internship", due: "2027-01-18", stage: "candidate", note: "",
    evidence: bi("Sample listing · The team tracks optical transceivers and AI cluster deployment.", "模拟招聘公告 · 团队跟踪光模块及 AI 集群部署。") },
];

export const tasks = [
  { id: "t1", time: "09:30", title: bi("Update accelerator shipment assumptions", "更新加速器出货假设"), detail: bi("Research · Aster Compute", "投研 · Aster Compute"), route: "/research/" },
  { id: "t2", time: "11:00", title: bi("Triage the latest source notes", "整理最新来源纪要"), detail: bi("Inbox · source review", "收件箱 · 来源复核"), route: "/inbox/" },
  { id: "t3", time: "15:00", title: bi("Prepare a TMT research interview outline", "准备 TMT 行业研究面试提纲"), detail: bi("Recruiting · Northbank Securities", "求职 · 北岸证券"), route: "/internships/" },
];

export const coverage = {
  compute: { name: "Aster Compute", unit: bi("Accelerator revenue ($bn)", "加速器收入（十亿美元）"), actual: [4.2, 4.6, 5.4, 6.0], forecast: [6.4, 7.1, 7.8, 8.7], risk: bi("Packaging qualification and accelerator mix", "封装认证及加速器产品组合") },
  cloud: { name: "Meridian Cloud", unit: bi("Infrastructure capex ($bn)", "基础设施资本开支（十亿美元）"), actual: [5.6, 6.0, 6.5, 7.9], forecast: [7.7, 8.1, 8.7, 9.5], risk: bi("Depreciation timing and cluster utilization", "折旧确认时点及集群利用率") },
  networking: { name: "AsterLink Networks", unit: bi("Optics revenue ($bn)", "光模块收入（十亿美元）"), actual: [0.7, 0.9, 1.1, 1.2], forecast: [1.3, 1.5, 1.7, 1.8], risk: bi("Channel inventory and component costs", "渠道库存及元器件成本") },
};

export function scenario(topic: Topic, change: number) {
  const { actual, forecast } = coverage[topic];
  const adjusted = forecast.map(value => {
    const cents = Math.round(value * 100);
    return Math.round(cents * (100 + change) / 100) / 100;
  });
  const total = adjusted.reduce((sum, value) => sum + value, 0);
  const prior = actual.reduce((sum, value) => sum + value, 0);
  return { adjusted, total, growth: (total / prior - 1) * 100 };
}

export const sampleJd = bi(
  "Company: Glenhaven Securities\nRole: Overseas TMT Equity Research Intern\nDepartment: Equity Research\nLocation: Hong Kong\nDeadline: 2027-01-15\n\nResponsibilities:\nTrack cloud capex and the AI accelerator supply chain. Build earnings bridges and draft weekly industry notes.\n\nQualifications:\nFinancial modeling and clear written English. Familiarity with semiconductor or cloud KPIs.",
  "公司：Glenhaven Securities\n岗位：海外 TMT 行业研究实习生\n部门：研究部\n地点：香港\n截止日期：2027-01-15\n\n岗位职责：\n跟踪云厂商资本开支与 AI 加速器供应链，搭建盈利桥接模型，撰写行业周报。\n\n任职要求：\n具备财务建模和英文写作能力，熟悉半导体或云计算指标。",
);
