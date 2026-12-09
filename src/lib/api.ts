import type { SearchBody, SearchResponse, UnlockResponse } from "@/types/api";

// note: fetch doesn't throw for 400/500, so we send back the status too

export async function searchPeople(body: SearchBody, signal: AbortSignal) {
  const res = await fetch("/api/people/search", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
    signal,
  });
  const data: SearchResponse = await res.json();
  return { status: res.status, data };
}

export async function unlockPerson(id: string, field: "email" | "phone") {
  const res = await fetch("/api/people/unlock", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ id, email_unlock: field === "email", phone_unlock: field === "phone" }),
  });
  const data: UnlockResponse = await res.json();
  return { status: res.status, data };
}
