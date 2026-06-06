import type { Person } from "@/lib/recruiter";

const COLORS = ["#4f46e5", "#0ea5e9", "#db2777", "#16a34a", "#d97706", "#7c3aed"];

function initials(name: string): string {
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? "")
    .join("");
}

export function PersonCard({ person, index }: { person: Person; index: number }) {
  const color = COLORS[index % COLORS.length];
  return (
    <article className="rounded-xl border border-border bg-card p-4 shadow-sm transition hover:border-accent">
      <div className="flex items-start gap-3">
        <div
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-sm font-bold text-white"
          style={{ background: color }}
        >
          {initials(person.name)}
        </div>
        <div className="min-w-0 flex-1">
          <h3 className="truncate font-semibold text-card-foreground">{person.name}</h3>
          {person.headline && <p className="line-clamp-1 text-xs text-muted-foreground">{person.headline}</p>}
        </div>
      </div>

      <p className="mt-3 line-clamp-3 rounded-lg bg-muted/60 p-2.5 text-sm text-card-foreground">
        “{person.postSnippet}”
      </p>

      <div className="mt-2 flex items-center gap-3 text-xs text-muted-foreground">
        {person.postedAt && <span>{person.postedAt}</span>}
        {person.likes != null && <span>♥ {person.likes.toLocaleString()}</span>}
        {person.comments != null && <span>💬 {person.comments.toLocaleString()}</span>}
      </div>

      <div className="mt-3 flex gap-2">
        <a
          href={person.profileUrl}
          target="_blank"
          rel="noreferrer"
          className="rounded-lg bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground transition hover:opacity-90"
        >
          View profile ↗
        </a>
        {person.postUrl && (
          <a
            href={person.postUrl}
            target="_blank"
            rel="noreferrer"
            className="rounded-lg border border-border px-3 py-1.5 text-xs font-medium transition hover:bg-muted"
          >
            See post
          </a>
        )}
      </div>
    </article>
  );
}
