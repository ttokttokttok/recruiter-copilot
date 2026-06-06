import type { Job, Person } from "@/lib/recruiter";

export type SearchResponse = {
  mode: "candidate" | "recruiter";
  jobs?: Job[];
  people?: Person[];
  cached?: boolean;
  error?: string;
};
