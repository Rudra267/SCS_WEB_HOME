import { queryCms } from "@/lib/db";

export const dynamic = "force-dynamic";

const numericParams = ["boardId", "stateId", "cityId"];

export async function GET(request) {
  try {
    const params = new URL(request.url).searchParams;
    const type = params.get("type");
    const values = Object.fromEntries(numericParams.map((name) => [name, params.get(name)]));

    for (const [name, value] of Object.entries(values)) {
      if (value && !/^\d+$/.test(value)) return Response.json({ error: `${name} must be a number.` }, { status: 400 });
    }

    let result;
    if (type === "boards") {
      result = await queryCms("select id, board as name from public.boards where status = 1 order by board");
    } else if (type === "states" && values.boardId) {
      result = await queryCms(
        `select distinct s.id, s.state as name
         from public.states s
         join public.cities c on c.state = s.id
         join public.schools sc on sc.city = c.id
         join public.school_boards sb on sb.school = sc.id
         where sb.board = $1 and sc.status = 1
         order by s.state`,
        [values.boardId],
      );
    } else if (type === "cities" && values.boardId && values.stateId) {
      result = await queryCms(
        `select distinct c.id, c.city as name
         from public.cities c
         join public.schools sc on sc.city = c.id
         join public.school_boards sb on sb.school = sc.id
         where c.state = $1 and sb.board = $2 and sc.status = 1
         order by c.city`,
        [values.stateId, values.boardId],
      );
    } else if (type === "branches" && values.boardId && values.stateId && values.cityId) {
      result = await queryCms(
        `select distinct sc.id, sc.name
         from public.schools sc
         join public.cities c on c.id = sc.city
         join public.school_boards sb on sb.school = sc.id
         where sc.city = $1 and c.state = $2 and sb.board = $3 and sc.status = 1
         order by sc.name`,
        [values.cityId, values.stateId, values.boardId],
      );
    } else {
      return Response.json({ error: "Invalid school finder request." }, { status: 400 });
    }

    return Response.json({ items: result.rows });
  } catch (error) {
    console.error("School finder API error", error);
    return Response.json({ error: "Unable to load school finder options." }, { status: 500 });
  }
}
