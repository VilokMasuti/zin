import "server-only";
import peopleJson from "@/data/people.json";
import type { Person } from "@/types/person";
import type { PublicPerson } from "@/types/api";

export const people = peopleJson as Person[];

// priya@acme.example -> p••••@acme.example
function maskEmail(person: Person) {
  if (!person.email) return "••••@" + person.company.domain;
  const [name, domain] = person.email.split("@");
  return name[0] + "••••@" + domain;
}

// +91 9812345610 -> +91 98••••••10
function maskPhone(person: Person) {
  if (!person.phone) return "+•• ••••••••••";
  const [code, number] = person.phone.split(" ");
  return code + " " + number.slice(0, 2) + "••••••" + number.slice(-2);
}

// unlocked looks like ["p_001:email", "p_004:phone"]
export function hideContacts(person: Person, unlocked: string[]): PublicPerson {
  const emailUnlocked = unlocked.includes(person.id + ":email");
  const phoneUnlocked = unlocked.includes(person.id + ":phone");

  return {
    ...person,
    email: emailUnlocked ? person.email : maskEmail(person),
    phone: phoneUnlocked ? person.phone : maskPhone(person),
    emailUnlocked,
    phoneUnlocked,
  };
}
