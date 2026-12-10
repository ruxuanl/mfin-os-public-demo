(() => {
  const storageKey = "mfin-public-interview-v1";
  const timing = { type: "项目 / 行为题", seconds: 120, reason: "用背景、行动、结果组织回答。" };
  const example = "我先对三家可比公司的收入来源和利润率做口径统一，再拆分价格与销量变化。随后用两档毛利率假设估算盈利对预期的影响，并记录下一季财报最值得验证的两项指标。";
  const questions = job => [
    `如果面试的是「${job.role_title}」，请用两分钟讲一个与岗位最相关的项目。你具体完成了哪些工作？`,
    "你会如何验证一家 AI 基础设施公司收入增长的主要驱动因素？",
    "请说明你的估值假设，并指出其中最可能使结论失效的变量。",
    "如果财报和渠道纪要给出不同信号，你会安排什么验证步骤？",
    "请讲述一次你发现数据口径不一致并修正分析的经历。",
    "如果只有一天为团队准备一页行业简报，你会优先交付什么？",
  ];

  function coaching(answer) {
    const evidence = /数据|财报|估值|模型|利润/.test(answer);
    const score = answer.length > 120 ? 85 : answer.length > 35 ? 78 : 62;
    return {
      provider: "sample",
      answer: "演示反馈按作答长度、结构和可识别的研究证据生成。样例得分只用于体验复盘。",
      evaluation: {
        score,
        dimensions: ["结构", "证据", "表达", "岗位相关性"].map(name => ({
          name, score, reason: name === "证据" && !evidence ? "补充一个数据口径或可复核来源。" : "建议先说结论，再用你的实际工作说明。",
        })),
        strengths: [evidence ? "回答提到了可用于验证的分析依据。" : "已提出回答框架。"],
        improvements: ["补充一项可以量化的结果，并说明你具体负责的步骤。"],
        expression: answer ? `先说结论，再用两条证据说明：${answer.slice(0, 160)}` : "先说结论，再说明依据和后续验证。",
        reference_answer: example,
      },
    };
  }

  function restore(fixture) {
    try {
      const saved = JSON.parse(sessionStorage.getItem(storageKey) ?? "null");
      if (saved?.sessions?.length) fixture.sessions.push(...saved.sessions);
    } catch {
      // Stored practice is optional in restricted browser sessions.
    }
    return fixture;
  }

  function save(db) {
    try {
      sessionStorage.setItem(storageKey, JSON.stringify({ sessions: db.sessions.filter(session => session.demo_session).slice(-5) }));
    } catch {
      // The open page continues to hold its current practice state.
    }
  }

  function finish(session) {
    session.state = "completed";
    session.completed_at = new Date().toISOString();
    const graded = session.turns.length;
    session.review = { score: graded ? Math.round(session.turns.reduce((sum, turn) => sum + turn.coaching.evaluation.score, 0) / graded) : null, graded };
  }

  function operate(db, command) {
    if (command.op === "start") {
      const job = db.catalog.jobs.find(item => item.id === command.job);
      const resume = db.catalog.resumes.find(item => item.id === command.resume);
      const session = { id: crypto.randomUUID(), demo_session: true, job, resume, projects: command.projects,
        state: "active", version: 1, turns: [], timing, question: questions(job)[0] };
      db.sessions.push(session);
      save(db);
      return session;
    }
    if (command.op === "qa") {
      const doc = db.docs.find(item => item.project === command.project);
      const hits = (doc?.chunks ?? []).slice(0, 1);
      const answer = hits[0] ? `样例问答。所选材料中可以引用的证据是「${String(hits[0].text).slice(0, 180)}」。建议再说明个人贡献和可复核的结果。` : "样例问答。先说明项目目标、自己的贡献，再补充量化结果。";
      return { answer, hits, mode: "keyword", provider: "sample", missing_information: ["可复核的量化结果"] };
    }
    if (command.op === "lock") {
      db.locked = command.locked;
      return {};
    }
    if (command.op === "confirm") {
      const doc = db.docs.find(item => item.id === command.id && item.project === command.project);
      return { sampleIndexed: doc?.chunks?.length ?? 0 };
    }
    const session = db.sessions.find(item => item.id === command.id && item.demo_session);
    if (!session || session.state !== "active") return {};
    if (command.op === "answer" && command.answer?.trim()) {
      const answer = command.answer.trim();
      session.turns.push({ question: session.question, answer, timing, input_mode: "text", hits: [],
        coaching_status: "completed", coaching: coaching(answer) });
      session.version++;
      const next = questions(session.job)[session.turns.length];
      if (next) session.question = next;
      else finish(session);
    } else if (command.op === "finish") {
      finish(session);
    }
    save(db);
    return session;
  }

  window.PUBLIC_INTERVIEW = { example, operate, restore };
})();
