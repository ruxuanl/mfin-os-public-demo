import { PageHeader } from "@/components/page-header";

export const metadata = { title: "模拟面试" };
export default function InterviewPage() {
  return <div className="page-shell interview-host-page">
    <PageHeader eyebrow="Interview workspace" title="模拟面试" description="选择样例岗位和简历，体验答题、模拟评分、知识库检索与复盘。" />
    <iframe title="面试助手：知识库、模拟面试与记录" src="/api/interview-runtime" className="interview-host-frame" />
  </div>;
}
