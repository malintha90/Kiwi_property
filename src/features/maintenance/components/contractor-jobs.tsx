"use client";

import Link from "next/link";
import { Card } from "@/components/ui/card";

export type ContractorJobSummary = {
  id: string;
  category: string;
  urgency: string;
  status: string;
  description: string;
  createdAt: string;
  imageUrls: string[];
  property: {
    id: string;
    name: string;
    addressLine1: string;
    suburb: string | null;
    city: string;
  };
  quoteStatus: string | null;
};

export function ContractorJobs({ jobs }: { jobs: ContractorJobSummary[] }) {
  if (jobs.length === 0) {
    return (
      <Card className="p-5">
        <p className="text-sm text-slate-500">No maintenance jobs match your registered categories.</p>
      </Card>
    );
  }

  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
      {jobs.map((job) => (
        <Link
          key={job.id}
          href={`/contractor/jobs/${job.id}`}
          className="overflow-hidden rounded-xl border border-slate-200 bg-white transition hover:border-[#4f46e5] hover:shadow-sm"
        >
          {job.imageUrls[0] ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={job.imageUrls[0]} alt={`${job.category} maintenance`} className="h-40 w-full object-cover" />
          ) : (
            <div className="grid h-40 place-items-center bg-slate-100 text-3xl text-slate-400" aria-label="No maintenance image">
              ⌂
            </div>
          )}
          <div className="p-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-bold uppercase tracking-wide text-[#4f46e5]">{job.category}</p>
                <h2 className="mt-1 font-bold text-slate-900">{job.property.name}</h2>
              </div>
              <span className="rounded-full bg-slate-100 px-2 py-1 text-[10px] font-bold">{job.urgency}</span>
            </div>
            <p className="mt-3 line-clamp-2 text-sm text-slate-600">{job.description}</p>
            <p className="mt-3 text-xs text-slate-500">{job.property.addressLine1}, {job.property.suburb || ""} {job.property.city}</p>
            <div className="mt-4 flex items-center justify-between">
              <span className="text-xs font-bold text-slate-500">{job.quoteStatus ? `Quote: ${job.quoteStatus}` : "Quote required"}</span>
              <span className="text-sm font-bold text-[#4f46e5]">View job →</span>
            </div>
          </div>
        </Link>
      ))}
    </div>
  );
}
