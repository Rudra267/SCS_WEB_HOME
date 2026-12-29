import { queryCms } from "@/lib/db";
import { signCmsImage } from "@/lib/s3";

export const dynamic = "force-dynamic";

export async function GET(request) {
  try {
    const branchValue = new URL(request.url).searchParams.get("branchId");
    const branchId = branchValue ? Number(branchValue) : null;
    if (branchValue && (!Number.isInteger(branchId) || branchId < 1)) {
      return Response.json({ error: "branchId must be a positive integer." }, { status: 400 });
    }

    const result = branchId
      ? await queryCms(
        `select * from admissions_cta_section
         where branch_id = $1 order by updated_at desc limit 1`,
        [branchId],
      )
      : { rows: [] };
    const sectionResult = result.rows[0]
      ? result
      : await queryCms(
        `select * from admissions_cta_section
         where branch_id is null order by updated_at desc limit 1`,
      );
    const section = sectionResult.rows[0];

    if (!section) return Response.json({ error: "Admissions CTA content was not found." }, { status: 404 });

    return Response.json({
      section: { ...section, image_url: await signCmsImage(section.image_url) },
      scope: { source: result.rows[0] ? "branch" : "corporate", branchId: result.rows[0] ? branchId : null },
    });
  } catch (error) {
    console.error("Admissions CTA API error", error);
    return Response.json({ error: "Unable to load admissions CTA content." }, { status: 500 });
  }
}
