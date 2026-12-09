import { getCredits, getUnlocked, saveCredits } from "@/lib/server/credits";
import { hideContacts, people } from "@/lib/server/people";

export async function POST(request: Request) {
  let body;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const person = people.find((p) => p.id === body?.id);
  if (!person) {
    return Response.json({ error: "Person not found" }, { status: 404 });
  }

  // one field per request
  let field: "email" | "phone";
  if (body.email_unlock === true) field = "email";
  else if (body.phone_unlock === true) field = "phone";
  else return Response.json({ error: "Send email_unlock or phone_unlock" }, { status: 400 });

  const credits = await getCredits();
  const unlocked = await getUnlocked();
  const key = person.id + ":" + field;

  // already unlocked = free, so double clicks don't charge twice
  if (unlocked.includes(key)) {
    return Response.json({ person: hideContacts(person, unlocked), credits_left: credits });
  }

  // no data for this person, don't take a credit
  if (person[field] === null) {
    await saveCredits(credits, [...unlocked, key]);
    return Response.json({ error: "No contact found", credits_left: credits }, { status: 422 });
  }

  if (credits < 1) {
    return Response.json({ error: "No credits left", credits_left: 0 }, { status: 403 });
  }

  unlocked.push(key);
  await saveCredits(credits - 1, unlocked);

  return Response.json({ person: hideContacts(person, unlocked), credits_left: credits - 1 });
}
