import { queryCms } from "@/lib/db";
import { signCmsImage } from "@/lib/s3";

export const dynamic = "force-dynamic";

async function getContent(table, branchId) {
  const corporate = await queryCms(
    `select * from ${table} where branch_id is null order by sort_order asc, id asc`,
  );
  const branch = branchId
    ? await queryCms(
      `select * from ${table} where branch_id = $1 order by sort_order asc, id asc`,
      [branchId],
    )
    : { rows: [] };
  const overrides = new Map(branch.rows.filter((item) => item.corporate_card_id).map((item) => [item.corporate_card_id, item]));
  return Promise.all(
    corporate.rows.map(async (item) => {
      const card = overrides.get(item.id) || item;
      return { ...card, image_url: await signCmsImage(card.image_url) };
    }),
  );
}

export async function GET(request) {
  try {
    const branchValue = new URL(request.url).searchParams.get("branchId");
    const branchId = branchValue ? Number(branchValue) : null;
    if (branchValue && (!Number.isInteger(branchId) || branchId < 1)) {
      return Response.json({ error: "branchId must be a positive integer." }, { status: 400 });
    }

    const [stories, news] = await Promise.all([
      getContent("parent_stories", branchId),
      getContent("news_events", branchId),
    ]);
    return Response.json({ stories, news });
  } catch (error) {
    console.error("Parent stories/news API error", error);
    return Response.json({ error: "Unable to load parent stories and news." }, { status: 500 });
  }
}
