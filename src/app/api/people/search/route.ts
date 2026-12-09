import { getCredits, getUnlocked } from "@/lib/server/credits";
import { hideContacts, people } from "@/lib/server/people";

export async function POST(request: Request) {
  let body;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid JSON" }, { status: 400 });
  }

  if (!body || typeof body !== "object") {
    return Response.json({ error: "Body must be an object" }, { status: 400 });
  }

  const count = body.count ?? 10;
  const page = body.page ?? 1;

  if (!Number.isInteger(count) || count < 1 || count > 20) {
    return Response.json({ error: "count must be between 1 and 20" }, { status: 400 });
  }
  if (!Number.isInteger(page) || page < 1) {
    return Response.json({ error: "page must be 1 or more" }, { status: 400 });
  }

  const q = String(body.q || "").trim().toLowerCase();

  // for testing the error screen
  if (q === "__fail") {
    return Response.json({ error: "Something went wrong" }, { status: 500 });
  }

  const industries: string[] = body.company_filters?.industry || [];
  const countries: string[] = body.company_filters?.company_hq_location?.country || [];
  const departments: string[] = body.people_filters?.department || [];
  const seniorities: string[] = body.people_filters?.seniority || [];
  const minSize: number = body.company_filters?.workforce_size?.min || 0;
  const maxSize: number = body.company_filters?.workforce_size?.max || Infinity;

  // empty filter = everyone matches
  const matches = people.filter((person) => {
    if (industries.length && !industries.includes(person.company.industry)) return false;
    if (countries.length && !countries.includes(person.company.hqCountry)) return false;
    if (departments.length && !departments.includes(person.department)) return false;
    if (seniorities.length && !seniorities.includes(person.seniority)) return false;
    if (person.company.workforceSize < minSize || person.company.workforceSize > maxSize) return false;

    if (q) {
      const text = (person.fullName + " " + person.title + " " + person.company.name).toLowerCase();
      if (!text.includes(q)) return false;
    }
    return true;
  });

  const start = (page - 1) * count;
  const unlocked = await getUnlocked();

  // mask on the server so real emails never reach the browser
  const data = matches.slice(start, start + count).map((person) => hideContacts(person, unlocked));

  return Response.json({
    data,
    page,
    count,
    total: matches.length,
    credits_left: await getCredits(),
  });
}
