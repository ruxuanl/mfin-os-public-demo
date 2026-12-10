import { PageHeader } from "@/components/page-header";

export const metadata = { title: "模拟面试" };
export default function InterviewPage() {
  return <div className="page-shell interview-host-page">
    <PageHeader eyebrow="Interview workspace" title="模拟面试" description="公开展示包含知识库样例、历史作答和复盘档案。" />
    <iframe title="面试助手：知识库、模拟面试与记录" src="/api/interview-runtime/records" className="interview-host-frame" />
  </div>;
}
