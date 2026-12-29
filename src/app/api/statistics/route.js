import { queryCms } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET(request) {
  try {
    const branchValue = new URL(request.url).searchParams.get("branchId");
    const branchId = branchValue ? Number(branchValue) : null;
    if (branchValue && (!Number.isInteger(branchId) || branchId < 1)) {
      return Response.json({ error: "branchId must be a positive integer." }, { status: 400 });
    }

    const corporate = await queryCms(
      `select id, icon, value, suffix, label, color, sort_order
       from statistics_cards where branch_id is null order by sort_order asc, id asc`,
    );
    const branch = branchId
      ? await queryCms(
        `select id, icon, value, suffix, label, color, sort_order, corporate_card_id
         from statistics_cards where branch_id = $1 order by sort_order asc, id asc`,
        [branchId],
      )
      : { rows: [] };
    const overrides = new Map(branch.rows.filter((card) => card.corporate_card_id).map((card) => [card.corporate_card_id, card]));
    const cards = corporate.rows.map((card) => overrides.get(card.id) || card);

    return Response.json({ cards, scope: { source: branch.rows.length ? "branch" : "corporate", branchId: branch.rows.length ? branchId : null } });
  } catch (error) {
    console.error("Statistics API error", error);
    return Response.json({ error: "Unable to load statistics." }, { status: 500 });
  }
}
