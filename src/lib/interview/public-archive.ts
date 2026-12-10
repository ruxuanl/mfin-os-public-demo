import { readFile } from "node:fs/promises";
import { join } from "node:path";

const base = "/api/interview-runtime";
const assets = {
  "app.js": "text/javascript; charset=utf-8",
  "voice.js": "text/javascript; charset=utf-8",
  "simulation.js": "text/javascript; charset=utf-8",
  "style.css": "text/css; charset=utf-8",
} as const;
const dir = () => join(process.cwd(), "local-data", "interview");
const headers = new Headers({
  "Cache-Control": "no-store",
  "X-Frame-Options": "SAMEORIGIN",
  "Content-Security-Policy": "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; frame-ancestors 'self'; object-src 'none'",
});

async function asset(name: string, type: string) {
  const bytes = await readFile(join(dir(), name));
  const responseHeaders = new Headers(headers);
  responseHeaders.set("Content-Type", type);
  return new Response(new Uint8Array(bytes), { headers: responseHeaders });
}

export async function readInterviewArchive(path: string) {
  if (path === "bootstrap.js") {
    return new Response(`window.INTERVIEW_BASE = ${JSON.stringify(base)};`, { headers: { "Content-Type": "text/javascript; charset=utf-8" } });
  }
  if (Object.hasOwn(assets, path)) return asset(path, assets[path as keyof typeof assets]);
  if (path === "api") return asset("fixture.json", "application/json; charset=utf-8");
  const source = /^api\/sources\/([a-z0-9_.:-]{1,130})$/i.exec(path);
  if (source) {
    const data = JSON.parse(await readFile(join(dir(), "fixture.json"), "utf8")) as {
      docs: { version: number; ready: boolean; chunks: { id: string }[] }[];
    };
    for (const doc of data.docs) {
      const chunk = doc.ready && doc.chunks.find(item => item.id === source[1]);
      if (chunk) return Response.json({ ...chunk, version: doc.version }, { headers });
    }
    return Response.json({ error: "此样例来源不可用。" }, { status: 404, headers });
  }
  const download = /^api\/records\/([0-9a-f-]{36})\/download$/i.exec(path);
  if (download) {
    try {
      const response = await asset(`archives/interview-${download[1]}.pdf`, "application/pdf");
      response.headers.set("Content-Disposition", `attachment; filename="interview-${download[1]}.pdf"`);
      return response;
    } catch {
      return new Response(null, { status: 404, headers });
    }
  }
  if (!/^(?:|records|knowledge(?:\/[a-z0-9-]+)?|interview(?:\/setup|\/sessions\/[a-z0-9-]+)?)$/i.test(path)) {
    return new Response(null, { status: 404, headers });
  }
  const html = await readFile(join(dir(), "index.html"), "utf8");
  const responseHeaders = new Headers(headers);
  responseHeaders.set("Content-Type", "text/html; charset=utf-8");
  const routed = html.replaceAll(/(href|src)="\//g, `$1="${base}/`);
  return new Response(routed.replace("</head>", `<script src="${base}/bootstrap.js"></script></head>`), { headers: responseHeaders });
}
