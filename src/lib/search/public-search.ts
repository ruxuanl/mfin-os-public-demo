import { findSkills } from "@/lib/skills/dictionary";
import type { Database } from "@/lib/supabase/database.types";

type Tables = Database["public"]["Tables"];
type Functions = Database["public"]["Functions"];
type Search = Functions["search_my_workspace"];
type Questions = Functions["query_my_opportunities"];
type SearchResult = Search["Returns"][number];
type QuestionResult = Questions["Returns"][number];
type SearchDocument = Omit<SearchResult, "snippet" | "score"> & { body: string };
type FixtureTables = Pick<Tables, "opportunities" | "opportunity_candidates" | "gmail_messages"
  | "opportunity_communications" | "opportunity_resume_assignments">;
export type SearchFixtures = { [K in keyof FixtureTables]?: FixtureTables[K]["Row"][] } & {
  resume_versions?: { id: string; user_id: string; content_text?: string }[];
};

const sampleDay = "2026-11-16";
const submittedReplyStages = new Set(["test", "interview", "offer"]);
const includes = (text: string | null | undefined, term: string) => (text ?? "").toLowerCase().includes(term.toLowerCase());
const readLimit = (value?: number) => Math.max(1, Math.min(value ?? 50, 100));
const joined = (...parts: (string | null | undefined)[]) => parts.filter(Boolean).join(" ");

function searchDocuments(db: SearchFixtures, owner: string): SearchDocument[] {
  const opportunities = (db.opportunities ?? []).filter(row => row.user_id === owner && row.record_state !== "trashed");
  const candidates = (db.opportunity_candidates ?? []).filter(row => row.user_id === owner &&
    !["tracked", "promoted", "dismissed"].includes(row.decision_status));
  const mail = (db.gmail_messages ?? []).filter(row => row.user_id === owner && row.classification !== "irrelevant");
  return [
    ...opportunities.map(row => ({
      object_type: "opportunity",
      object_id: row.id,
      title: `${row.company} · ${row.role_title}`,
      body: joined(row.department, row.location, row.substage, row.responsibilities, row.requirements, row.application_method, row.raw_jd?.slice(0, 6000)),
      track: row.track, company: row.company, location: row.location, stage: row.main_stage, deadline: row.deadline,
      source_kind: row.raw_jd ? "jd_paste" : "user", source_url: null,
      source_at: row.posted_on ?? row.created_at, indexed_at: row.updated_at,
    })),
    ...candidates.map(row => ({
      object_type: "candidate",
      object_id: row.id,
      title: `${row.company} · ${row.role_title}`,
      body: joined(row.department, row.location, row.source_summary),
      track: row.track, company: row.company, location: row.location, stage: row.decision_status, deadline: row.deadline,
      source_kind: row.jd_fingerprint ? "jd_paste" : "user", source_url: null,
      source_at: row.posted_on ?? row.discovered_at ?? row.created_at, indexed_at: row.updated_at,
    })),
    ...mail.map(row => ({
      object_type: "gmail_message",
      object_id: row.id,
      title: row.subject?.trim() || "（无主题邮件）",
      body: joined(row.sender_summary, row.summary, row.action_title),
      track: null, company: null, location: null, stage: row.classification,
      deadline: row.action_due_at ? new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Hong_Kong",
        year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date(row.action_due_at)) : null,
      source_kind: "gmail", source_url: null, source_at: row.received_at, indexed_at: row.updated_at,
    })),
  ];
}

export function searchPublicWorkspace(db: SearchFixtures, owner: string, args: Search["Args"]): SearchResult[] {
  const terms = args.target_query.toLowerCase().split(/\s+/).filter(Boolean).slice(0, 8);
  return searchDocuments(db, owner).filter(row =>
    (!args.target_types?.length || args.target_types.includes(row.object_type)) &&
    (!args.target_track || row.track === args.target_track) &&
    (!args.target_stage || row.stage === args.target_stage) &&
    (!args.target_company || includes(row.company, args.target_company)) &&
    (!args.target_location || includes(row.location, args.target_location)) &&
    (!args.target_deadline_from || Boolean(row.deadline && row.deadline >= args.target_deadline_from)) &&
    (!args.target_deadline_to || Boolean(row.deadline && row.deadline <= args.target_deadline_to)) &&
    terms.every(term => includes(`${row.title} ${row.body}`, term))
  ).map(({ body, ...row }) => {
    const start = terms[0] ? Math.max(0, body.toLowerCase().indexOf(terms[0]) - 40) : 0;
    const score = terms.reduce((sum, term) =>
      sum + (includes(row.title, term) ? 3 : 0) + (includes(body, term) ? 1 : 0), 0);
    return { ...row, snippet: body.slice(start, start + 160), score };
  }).sort((a, b) => b.score - a.score || (b.source_at ?? "").localeCompare(a.source_at ?? ""))
    .slice(0, readLimit(args.target_limit));
}

export function queryPublicOpportunities(db: SearchFixtures, owner: string, args: Questions["Args"]): QuestionResult[] {
  const mailDates = new Map((db.gmail_messages ?? []).filter(row => row.user_id === owner).map(row => [row.id, row.received_at]));
  const sampleEnd = new Date(Date.parse(sampleDay) + (args.target_deadline_within_days ?? 0) * 86_400_000).toISOString().slice(0, 10);
  return (db.opportunities ?? []).filter(row =>
    row.user_id === owner && row.record_state === "active" &&
    (!args.target_stages?.length || args.target_stages.includes(row.main_stage)) &&
    (!args.target_track || row.track === args.target_track) &&
    (!args.target_company || includes(row.company, args.target_company)) &&
    (!args.target_location || includes(row.location, args.target_location)) &&
    (args.target_deadline_within_days == null || Boolean(row.deadline && row.deadline >= sampleDay && row.deadline <= sampleEnd))
  ).sort((a, b) => (a.deadline ?? "9999-12-31").localeCompare(b.deadline ?? "9999-12-31") ||
    b.updated_at.localeCompare(a.updated_at)).flatMap(row => {
    const skills = findSkills(joined(row.role_title, row.responsibilities, row.requirements, row.raw_jd)).map(skill => skill.key);
    if (args.target_skills?.some(skill => !skills.includes(skill))) return [];

    const assignment = (db.opportunity_resume_assignments ?? []).find(item =>
      item.user_id === owner && item.opportunity_id === row.id && item.is_current);
    const resume = (db.resume_versions ?? []).find(item => item.user_id === owner && item.id === assignment?.resume_version_id);
    const coveredSkills = new Set(findSkills(resume?.content_text ?? "").map(skill => skill.key));
    const missing = skills.filter(skill => !coveredSkills.has(skill));
    const relevantGap = missing.some(skill => !args.target_skills?.length || args.target_skills.includes(skill));
    const appliedAt = Date.parse(row.applied_at ?? row.created_at);
    const replied = submittedReplyStages.has(row.main_stage) || row.close_reason === "rejected" ||
      (db.opportunity_communications ?? []).some(item => item.user_id === owner && item.opportunity_id === row.id &&
        item.status === "linked" && Date.parse(mailDates.get(item.gmail_message_id) ?? "") >= appliedAt);
    if (args.target_replied != null && args.target_replied !== replied) return [];
    if (args.target_resume_gap != null && args.target_resume_gap !== relevantGap) return [];
    return [{
      opportunity_id: row.id, track: row.track, company: row.company, role_title: row.role_title,
      main_stage: row.main_stage, deadline: row.deadline, skills, missing_skills: missing, replied,
    }];
  }).slice(0, readLimit(args.target_limit));
}
