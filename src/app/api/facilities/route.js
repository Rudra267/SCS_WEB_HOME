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

    const corporate = await queryCms(
      `select id, title, heading, description, sort_order, image_name, background_image
       from facilities_cards where branch_id is null order by sort_order asc, id asc`,
    );
    const branch = branchId
      ? await queryCms(
        `select id, title, heading, description, sort_order, image_name, background_image, corporate_card_id
         from facilities_cards where branch_id = $1 order by sort_order asc, id asc`,
        [branchId],
      )
      : { rows: [] };
    const overrides = new Map(branch.rows.filter((card) => card.corporate_card_id).map((card) => [card.corporate_card_id, card]));
    const cards = corporate.rows.map((card) => overrides.get(card.id) || card);

    const cardsWithSignedImages = await Promise.all(
      cards.map(async (card) => ({ ...card, background_image: await signCmsImage(card.background_image) })),
    );

    return Response.json({ cards: cardsWithSignedImages, scope: { source: branch.rows.length ? "branch" : "corporate", branchId: branch.rows.length ? branchId : null } });
  } catch (error) {
    console.error("Facilities API error", error);
    return Response.json({ error: "Unable to load facilities." }, { status: 500 });
  }
}
