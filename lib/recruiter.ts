import { ApifyClient } from "apify-client";

const client = new ApifyClient({ token: process.env.APIFY_TOKEN });

export type Job = {
  title: string;
  company: string;
  location: string;
  salary?: string;
  jobType?: string;
  postedAt?: string;
  rating?: number | null;
  reviews?: number | null;
  url: string;
  applyUrl?: string;
  snippet?: string;
};

export type Person = {
  name: string;
  headline?: string;
  profileUrl: string;
  avatar?: string;
  postSnippet: string;
  postUrl: string;
  postedAt?: string;
  likes?: number | null;
  comments?: number | null;
};

type Row = Record<string, unknown>;

const str = (v: unknown): string => (v == null ? "" : String(v));
const numOrNull = (v: unknown): number | null => {
  if (v == null) return null;
  const n = typeof v === "string" ? parseFloat(v.replace(/[^0-9.]/g, "")) : Number(v);
  return Number.isFinite(n) ? n : null;
};

async function items(actor: string, input: Record<string, unknown>): Promise<Row[]> {
  const run = await client.actor(actor).call(input, { timeout: 150 });
  const { items } = await client.dataset(run.defaultDatasetId).listItems();
  return items as Row[];
}

// ---- Candidate mode: Indeed job listings ----
export async function searchJobs(role: string, location: string): Promise<Job[]> {
  const rows = await items("misceres/indeed-scraper", {
    position: role,
    location: location || "Remote",
    country: "US",
    maxItemsPerSearch: 24,
    saveOnlyUniqueItems: true,
    parseCompanyDetails: false,
    followApplyRedirects: false,
  });

  const seen = new Set<string>();
  const jobs: Job[] = [];
  for (const r of rows) {
    const title = str(r.positionName);
    if (!title) continue;
    const key = `${title}@${str(r.company)}@${str(r.location)}`.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    const jobType = Array.isArray(r.jobType) ? (r.jobType as string[]).join(", ") : str(r.jobType);
    jobs.push({
      title,
      company: str(r.company),
      location: str(r.location),
      salary: r.salary ? str(r.salary) : undefined,
      jobType: jobType || undefined,
      postedAt: str(r.postedAt) || undefined,
      rating: numOrNull(r.rating),
      reviews: numOrNull(r.reviewsCount),
      url: str(r.url),
      applyUrl: str(r.externalApplyLink) || undefined,
      snippet: str(r.description).slice(0, 220) || undefined,
    });
  }
  return jobs;
}

// ---- Recruiter mode: people actively posting about a topic on LinkedIn ----
export async function searchPeople(query: string): Promise<Person[]> {
  const rows = await items("harvestapi/linkedin-post-search", {
    searchQueries: [query],
    maxPosts: 24,
    profileScraperMode: "short",
    sortBy: "relevance",
  });

  const byPerson = new Map<string, Person>();
  for (const r of rows) {
    const author = (r.author as Row) ?? {};
    if (str(author.type) === "company") continue;
    const name = str(author.name);
    if (!name) continue;
    const id = str(author.publicIdentifier) || str(author.linkedinUrl) || name;
    if (byPerson.has(id)) continue; // one card per person — their first/top matching post
    const eng = (r.engagement as Row) ?? {};
    byPerson.set(id, {
      name,
      headline: str(author.headline ?? author.info ?? author.position ?? author.occupation) || undefined,
      profileUrl: str(author.linkedinUrl) || `https://www.linkedin.com/in/${str(author.publicIdentifier)}`,
      avatar: str((author.avatar as Row)?.url ?? author.picture ?? author.photo) || undefined,
      postSnippet: str(r.content).slice(0, 240),
      postUrl: str(r.linkedinUrl ?? r.shareLinkedinUrl),
      postedAt: postedLabel(r.postedAt),
      likes: numOrNull(eng.likes ?? eng.reactions ?? eng.reactionCount),
      comments: numOrNull(eng.comments ?? eng.commentCount),
    });
  }
  return [...byPerson.values()];
}

function postedLabel(v: unknown): string | undefined {
  if (!v) return undefined;
  const raw = typeof v === "string" ? v : str((v as Row).relative ?? (v as Row).date ?? (v as Row).text);
  if (!raw) return undefined;
  const ts = Date.parse(raw);
  if (!Number.isNaN(ts)) return relTime(ts);
  return raw;
}

function relTime(ts: number): string {
  const s = Math.max(0, (Date.now() - ts) / 1000);
  if (s < 3600) return `${Math.floor(s / 60)}m ago`;
  if (s < 86400) return `${Math.floor(s / 3600)}h ago`;
  if (s < 604800) return `${Math.floor(s / 86400)}d ago`;
  return `${Math.floor(s / 604800)}w ago`;
}
