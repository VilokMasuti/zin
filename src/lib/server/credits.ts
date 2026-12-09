import "server-only";
import { cookies } from "next/headers";
import { START_CREDITS } from "@/lib/options";

// no database, so credits are saved in httpOnly cookies (js in the page can't touch them)

export async function getCredits() {
  const cookieStore = await cookies();
  const value = cookieStore.get("credits")?.value;
  if (value === undefined) return START_CREDITS;

  const credits = Number(value);
  if (credits >= 0 && credits <= START_CREDITS) return credits;
  return START_CREDITS;
}

export async function getUnlocked() {
  const cookieStore = await cookies();
  const value = cookieStore.get("unlocked")?.value;
  return value ? value.split(",") : [];
}

export async function saveCredits(credits: number, unlocked: string[]) {
  const cookieStore = await cookies();
  const options = { httpOnly: true, path: "/", maxAge: 60 * 60 * 24 * 7 };

  cookieStore.set("credits", String(credits), options);
  cookieStore.set("unlocked", unlocked.join(","), options);
}
