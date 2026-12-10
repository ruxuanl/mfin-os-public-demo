import { InternshipRadar } from "@/components/internship-radar";

export function InternshipRadarSection() {
  return <section className="workspace-section">
    <div className="workspace-section-heading"><div><h2>实习岗位发现雷达</h2><p>模拟跨渠道搜索，核对样例证据并选择候选。</p></div></div>
    <InternshipRadar snapshot={{ items: [], runs: [] }} />
  </section>;
}
