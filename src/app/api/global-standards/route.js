import { queryCms } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET(request) {
  try {
    const value = new URL(request.url).searchParams.get("branchId");
    const branchId = value ? Number(value) : null;

    if (value && (!Number.isInteger(branchId) || branchId < 1)) {
      return Response.json({ error: "branchId must be a positive integer." }, { status: 400 });
    }

    const branchSection = branchId
      ? await queryCms(
        `select subheading, heading, description
         from global_standards_section
         where branch_id = $1
         order by updated_at desc limit 1`,
        [branchId],
      )
      : { rows: [] };
    const source = branchSection.rows[0] ? "branch" : "corporate";
    const sectionResult = source === "branch"
      ? branchSection
      : await queryCms(
        `select subheading, heading, description
         from global_standards_section
         where branch_id is null
         order by updated_at desc limit 1`,
      );
    const corporateCardsResult = await queryCms(
      `select id, title, description, sort_order
       from global_standards_cards
       where branch_id is null
       order by sort_order asc, id asc`,
    );
    const branchCardsResult = source === "branch"
      ? await queryCms(
        `select id, title, description, sort_order, corporate_card_id
         from global_standards_cards
         where branch_id = $1
         order by sort_order asc, id asc`,
        [branchId],
      )
      : { rows: [] };
    const overrides = new Map(
      branchCardsResult.rows
        .filter((card) => card.corporate_card_id)
        .map((card) => [card.corporate_card_id, card]),
    );
    const cards = corporateCardsResult.rows.map((card) => overrides.get(card.id) || card);
    const section = sectionResult.rows[0];

    if (!section) {
      return Response.json({ error: "Global Standards content was not found." }, { status: 404 });
    }

    return Response.json({
      section,
      cards,
      scope: { source, branchId: source === "branch" ? branchId : null },
    });
  } catch (error) {
    console.error("Global Standards API error", error);
    return Response.json({ error: "Unable to load Global Standards content." }, { status: 500 });
  }
}
