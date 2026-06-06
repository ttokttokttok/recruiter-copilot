import type { Job } from "@/lib/recruiter";

export function JobCard({ job }: { job: Job }) {
  return (
    <article className="rounded-xl border border-border bg-card p-4 shadow-sm transition hover:border-primary">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="truncate font-semibold text-card-foreground">{job.title}</h3>
          <p className="text-sm text-muted-foreground">
            {job.company}
            {job.rating != null && job.rating > 0 && (
              <span className="ml-1 text-amber-500">
                ★ {job.rating}
                {job.reviews ? <span className="text-muted-foreground"> ({job.reviews.toLocaleString()})</span> : null}
              </span>
            )}
          </p>
        </div>
        {job.salary && (
          <span className="shrink-0 rounded-md bg-green-50 px-2 py-1 text-xs font-semibold text-green-700">
            {job.salary}
          </span>
        )}
      </div>

      <div className="mt-2 flex flex-wrap gap-1.5 text-xs">
        <span className="rounded-md bg-muted px-2 py-0.5 text-muted-foreground">📍 {job.location}</span>
        {job.jobType && <span className="rounded-md bg-muted px-2 py-0.5 text-muted-foreground">{job.jobType}</span>}
        {job.postedAt && <span className="rounded-md bg-muted px-2 py-0.5 text-muted-foreground">{job.postedAt}</span>}
      </div>

      {job.snippet && <p className="mt-2 line-clamp-2 text-sm text-muted-foreground">{job.snippet}</p>}

      <div className="mt-3 flex gap-2">
        <a
          href={job.applyUrl || job.url}
          target="_blank"
          rel="noreferrer"
          className="rounded-lg bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground transition hover:opacity-90"
        >
          Apply ↗
        </a>
        <a
          href={job.url}
          target="_blank"
          rel="noreferrer"
          className="rounded-lg border border-border px-3 py-1.5 text-xs font-medium transition hover:bg-muted"
        >
          View on Indeed
        </a>
      </div>
    </article>
  );
}
