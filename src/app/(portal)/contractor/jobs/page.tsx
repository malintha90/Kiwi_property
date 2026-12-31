import { ContractorJobs } from "@/features/maintenance/components/contractor-jobs";
import { getContractorJobs } from "@/server/maintenance/contractor-workflow";
import { createClient } from "@supabase/supabase-js";
import { getCurrentUserProfile } from "@/server/auth/current-role";
import { redirect } from "next/navigation";

export const instant = false;

export default async function ContractorJobsPage() {
  const profile = await getCurrentUserProfile();
  if (profile.role !== "CONTRACTOR") redirect("/dashboard");

  let jobs;
  try {
    jobs = await getContractorJobs();
  } catch {
    redirect("/dashboard");
  }
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const storage = supabaseUrl && serviceRoleKey && serviceRoleKey !== "your_supabase_service_role_key"
    ? createClient(supabaseUrl, serviceRoleKey)
    : null;

  const serialised = await Promise.all(jobs.map(async (job) => {
    let imageUrls: string[] = [];
    if (storage) {
      const signed = await Promise.all(job.imageUrls.map((path) =>
        storage.storage.from("property-documents").createSignedUrl(path, 3600).then(({ data }) => data?.signedUrl ?? null),
      ));
      imageUrls = signed.filter((url): url is string => Boolean(url));
    }
    return {
      id: job.id,
      category: job.category,
      urgency: job.urgency,
      status: job.status,
      description: job.description,
      accessNotes: job.accessNotes,
      imageUrls,
      createdAt: job.createdAt.toISOString(),
      property: job.property,
      quoteStatus:
        job.quotes[0]?.status === "ACCEPTED"
          ? "ACCEPTED"
          : job.quotes[0]?.status === "REJECTED"
            ? "REJECTED"
            : job.status === "JOB_CREATED" || job.status === "COMPLETED"
              ? "REJECTED"
              : job.quotes[0]?.status ?? null,
      jobStatus: job.status,
    };
  }));

  return (
    <div className="p-4 lg:p-8">
      <div className="mb-5">
        <h1 className="text-2xl font-bold text-slate-900">Jobs</h1>
        <p className="mt-1 text-sm text-slate-500">Maintenance requests matching your registered categories</p>
      </div>
      <ContractorJobs jobs={serialised} />
    </div>
  );
}
