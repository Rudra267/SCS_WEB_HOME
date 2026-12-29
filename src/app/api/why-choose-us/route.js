import { queryCms } from "@/lib/db";
import { signCmsImage } from "@/lib/s3";

export const dynamic = "force-dynamic";

function parseBranchId(request) {
  const value = new URL(request.url).searchParams.get("branchId");

  if (!value) return null;

  const branchId = Number(value);
  if (!Number.isInteger(branchId) || branchId < 1) {
    return { error: "branchId must be a positive integer." };
  }

  return branchId;
}

export async function GET(request) {
  try {
    const branchId = parseBranchId(request);
    if (branchId?.error) {
      return Response.json({ error: branchId.error }, { status: 400 });
    }

    const sectionResult = await queryCms(
      `select eyebrow, heading, branch_id
       from why_choose_us_section
       where branch_id is not distinct from $1
       order by updated_at desc
       limit 1`,
      [branchId],
    );

    const source = branchId && sectionResult.rows[0] ? "branch" : "corporate";
    const effectiveBranchId = source === "branch" ? branchId : null;
    const effectiveSectionResult = source === "corporate" && branchId
      ? await queryCms(
        `select eyebrow, heading, branch_id
         from why_choose_us_section
         where branch_id is null
         order by updated_at desc
         limit 1`,
      )
      : sectionResult;

    const corporateCardsResult = await queryCms(
        `select id, title, description, sort_order, color, image_name, background_image
         from why_choose_us_cards
         where branch_id is null
         order by sort_order asc, id asc`,
      );
    const branchCardsResult = effectiveBranchId
      ? await queryCms(
        `select id, title, description, sort_order, color, image_name, background_image, corporate_card_id
         from why_choose_us_cards
         where branch_id = $1
         order by sort_order asc, id asc`,
        [effectiveBranchId],
      )
      : { rows: [] };

    const corporateCards = corporateCardsResult.rows;
    const branchCards = branchCardsResult.rows;
    const branchCardsByCorporateId = new Map(
      branchCards
        .filter((card) => card.corporate_card_id)
        .map((card) => [card.corporate_card_id, card]),
    );
    const cards = effectiveBranchId && branchCards.length > 0
      ? corporateCards.map((card) => branchCardsByCorporateId.get(card.id) || card)
      : corporateCards;
    const cardsWithSignedImages = await Promise.all(
      cards.map(async (card) => ({
        ...card,
        background_image: await signCmsImage(card.background_image),
      })),
    );

    const section = effectiveSectionResult.rows[0];
    if (!section) {
      return Response.json({ error: "Why Parents Choose Us content was not found." }, { status: 404 });
    }

    return Response.json({
      section: {
        eyebrow: section.eyebrow,
        heading: section.heading,
      },
      cards: cardsWithSignedImages,
      scope: {
        source,
        branchId: effectiveBranchId,
      },
    });
  } catch (error) {
    console.error("Why Parents Choose Us API error", error);
    return Response.json({ error: "Unable to load Why Parents Choose Us content." }, { status: 500 });
  }
}
