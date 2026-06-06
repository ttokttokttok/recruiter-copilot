import { searchJobs, searchPeople } from "@/lib/recruiter";

export const runtime = "nodejs";
export const maxDuration = 300;

const CACHE = new Map<string, { at: number; data: unknown }>();
const TTL_MS = 1000 * 60 * 30;

export async function POST(req: Request) {
  if (!process.env.APIFY_TOKEN) {
    return Response.json({ error: "APIFY_TOKEN is not set on the server." }, { status: 500 });
  }
  const body = (await req.json().catch(() => ({}))) as {
    mode?: string;
    role?: string;
    location?: string;
    query?: string;
  };
  const mode = body.mode === "recruiter" ? "recruiter" : "candidate";

  if (mode === "candidate" && !body.role?.trim()) {
    return Response.json({ error: "Enter a role to search for." }, { status: 400 });
  }
  if (mode === "recruiter" && !body.query?.trim()) {
    return Response.json({ error: "Enter skills or a topic to search for." }, { status: 400 });
  }

  const key =
    mode === "candidate"
      ? `c:${body.role?.trim().toLowerCase()}:${(body.location ?? "").trim().toLowerCase()}`
      : `r:${body.query?.trim().toLowerCase()}`;
  const hit = CACHE.get(key);
  if (hit && Date.now() - hit.at < TTL_MS) {
    return Response.json({ ...(hit.data as object), cached: true });
  }

  try {
    const data =
      mode === "candidate"
        ? { mode, jobs: await searchJobs(body.role!.trim(), (body.location ?? "").trim()) }
        : { mode, people: await searchPeople(body.query!.trim()) };
    CACHE.set(key, { at: Date.now(), data });
    return Response.json(data);
  } catch (err) {
    return Response.json({ error: err instanceof Error ? err.message : "Search failed." }, { status: 502 });
  }
}
