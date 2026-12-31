import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { createClient } from "@supabase/supabase-js";
import { ContractorJobDetail } from "@/features/maintenance/components/contractor-job-detail";
import { getContractorJob } from "@/server/maintenance/contractor-workflow";
import { getCurrentUserProfile } from "@/server/auth/current-role";

export const instant = false;

export default async function ContractorJobDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const profile = await getCurrentUserProfile();
  if (profile.role !== "CONTRACTOR") redirect("/dashboard");

  let job;
  try {
    job = await getContractorJob(id);
  } catch {
    notFound();
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const storage = supabaseUrl && serviceRoleKey && serviceRoleKey !== "your_supabase_service_role_key"
    ? createClient(supabaseUrl, serviceRoleKey)
    : null;
  let imageUrls: string[] = [];
  if (storage) {
    const signed = await Promise.all(job.imageUrls.map((path) =>
      storage.storage.from("property-documents").createSignedUrl(path, 3600).then(({ data }) => data?.signedUrl ?? null),
    ));
    imageUrls = signed.filter((url): url is string => Boolean(url));
  }

  return (
    <div className="p-4 lg:p-8">
      <Link href="/contractor/jobs" className="mb-4 inline-block text-sm font-semibold text-[#4f46e5]">← Back to jobs</Link>
      <ContractorJobDetail
        job={{
          id: job.id,
          category: job.category,
          urgency: job.urgency,
          status: job.status,
          description: job.description,
          accessNotes: job.accessNotes,
          imageUrls,
          createdAt: job.createdAt.toISOString(),
          property: job.property,
          quotes: await Promise.all(job.quotes.map(async (quote) => ({
            id: quote.id,
            amountCents: quote.amountCents,
            gstCents: quote.gstCents,
            description: quote.description,
            estimatedDuration: quote.estimatedDuration,
            status: quote.status,
            quoteFileName: quote.quoteFileName,
            quoteFileUrl: quote.quoteFileStoragePath && storage
              ? (await storage.storage
                  .from("property-documents")
                  .createSignedUrl(quote.quoteFileStoragePath, 60 * 60)).data?.signedUrl ?? null
              : null,
          }))),
          completionSubmitted: job.completions.length > 0,
        }}
      />
    </div>
  );
}
