"use client";

import { useState } from "react";
import { JobCard } from "@/components/JobCard";
import { PersonCard } from "@/components/PersonCard";
import type { SearchResponse } from "@/components/types";

type Mode = "candidate" | "recruiter";

export default function Page() {
  const [mode, setMode] = useState<Mode>("candidate");
  const [role, setRole] = useState("");
  const [location, setLocation] = useState("");
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<SearchResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function run() {
    setError(null);
    if (mode === "candidate" && !role.trim()) return setError("Enter a role to search for.");
    if (mode === "recruiter" && !query.trim()) return setError("Enter skills or a topic.");
    setLoading(true);
    setData(null);
    try {
      const res = await fetch("/api/search", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mode, role, location, query }),
      });
      const json = (await res.json()) as SearchResponse;
      if (!res.ok || json.error) throw new Error(json.error || "Search failed.");
      setData(json);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  function switchMode(m: Mode) {
    setMode(m);
    setData(null);
    setError(null);
  }

  const jobs = data?.jobs ?? [];
  const people = data?.people ?? [];
  const count = mode === "candidate" ? jobs.length : people.length;

  return (
    <main className="mx-auto max-w-4xl px-4 py-10">
      <header className="text-center">
        <div className="text-4xl">💼</div>
        <h1 className="mt-2 text-3xl font-black tracking-tight sm:text-4xl">Recruiter Copilot</h1>
        <p className="mx-auto mt-2 max-w-xl text-sm text-muted-foreground">
          Two sides of hiring, one app. Find your next role from live Indeed listings — or surface
          warm leads from people posting on LinkedIn. Scraped on demand with Apify.
        </p>
      </header>

      {/* Mode toggle */}
      <div className="mx-auto mt-7 flex w-full max-w-md rounded-xl border border-border bg-card p-1">
        {(["candidate", "recruiter"] as Mode[]).map((m) => (
          <button
            key={m}
            onClick={() => switchMode(m)}
            className={`flex-1 rounded-lg py-2 text-sm font-semibold capitalize transition ${
              mode === m ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"
            }`}
          >
            {m === "candidate" ? "🔎 I'm job hunting" : "🎯 I'm recruiting"}
          </button>
        ))}
      </div>

      {/* Inputs */}
      <div className="mx-auto mt-4 max-w-2xl">
        {mode === "candidate" ? (
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-[1fr_1fr_auto]">
            <input
              value={role}
              onChange={(e) => setRole(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && run()}
              placeholder="Role (e.g. frontend engineer)"
              className="rounded-xl border border-border bg-card px-3 py-3 outline-none focus:border-primary"
            />
            <input
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && run()}
              placeholder="Location (e.g. Remote)"
              className="rounded-xl border border-border bg-card px-3 py-3 outline-none focus:border-primary"
            />
            <button
              onClick={run}
              disabled={loading}
              className="rounded-xl bg-primary px-6 py-3 font-bold text-primary-foreground transition hover:opacity-90 disabled:opacity-60"
            >
              {loading ? "…" : "Find jobs"}
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-[1fr_auto]">
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && run()}
              placeholder="Skills or topic (e.g. react developer, b2b sales)"
              className="rounded-xl border border-border bg-card px-3 py-3 outline-none focus:border-primary"
            />
            <button
              onClick={run}
              disabled={loading}
              className="rounded-xl bg-primary px-6 py-3 font-bold text-primary-foreground transition hover:opacity-90 disabled:opacity-60"
            >
              {loading ? "…" : "Find people"}
            </button>
          </div>
        )}
        <p className="mt-2 text-center text-xs text-muted-foreground">
          {mode === "candidate"
            ? "Aggregated, de-duped listings from Indeed."
            : "People actively posting about this on LinkedIn — warm outreach leads."}
        </p>
      </div>

      {error && (
        <p className="mx-auto mt-4 max-w-2xl rounded-lg border border-red-300 bg-red-50 p-3 text-sm text-red-700">
          {error}
        </p>
      )}

      {loading && (
        <div className="mx-auto mt-8 max-w-2xl rounded-2xl border border-border bg-card p-6">
          <div className="flex items-center gap-3 text-sm">
            <span className="h-2.5 w-2.5 rounded-full bg-primary shimmer" />
            <span>
              {mode === "candidate"
                ? "Scraping Indeed — misceres/indeed-scraper"
                : "Searching LinkedIn posts — harvestapi/linkedin-post-search"}
            </span>
          </div>
          <p className="mt-2 text-xs text-muted-foreground">Live scrape — ~20–60s.</p>
        </div>
      )}

      {data && (
        <div className="mt-8">
          <p className="mb-3 text-sm text-muted-foreground">
            {count} {mode === "candidate" ? "jobs" : "people"} found
            {data.cached ? " · cached" : ""}
          </p>
          {count === 0 ? (
            <p className="rounded-xl border border-border bg-card p-6 text-center text-sm text-muted-foreground">
              No results — try a broader {mode === "candidate" ? "role or location" : "topic"}.
            </p>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              {mode === "candidate"
                ? jobs.map((j, i) => <JobCard key={i} job={j} />)
                : people.map((p, i) => <PersonCard key={i} person={p} index={i} />)}
            </div>
          )}
        </div>
      )}

      <footer className="mt-12 border-t border-border pt-6 text-center text-xs text-muted-foreground">
        Built on{" "}
        <a className="text-primary hover:underline" href="https://apify.com" target="_blank" rel="noreferrer">
          Apify
        </a>{" "}
        · misceres/indeed-scraper · harvestapi/linkedin-post-search
      </footer>
    </main>
  );
}
