import { readInterviewArchive } from "@/lib/interview/public-archive";

export const runtime = "nodejs";

export async function GET(_: Request, context: { params: Promise<{ path?: string[] }> }) {
  const segments = (await context.params).path ?? [];
  if (segments.some(segment => !/^[a-z0-9_.:-]{1,130}$/i.test(segment) || segment === ".." || segment === ".")) {
    return new Response(null, { status: 404 });
  }
  return readInterviewArchive(segments.join("/"));
}
