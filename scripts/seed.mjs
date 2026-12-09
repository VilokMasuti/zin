import { faker, fakerEN_GB, fakerEN_IN, fakerEN_US } from "@faker-js/faker";
import assert from "node:assert/strict";
import { mkdirSync, writeFileSync } from "node:fs";

for (const f of [faker, fakerEN_IN, fakerEN_US, fakerEN_GB]) f.seed(42);

const SENIORITIES = [
  "Intern",
  "Associate",
  "Manager",
  "Director",
  "VP",
  "C-Level",
];
const DEPARTMENTS = [
  "Sales",
  "Marketing",
  "Engineering",
  "HR",
  "Finance",
  "Operations",
];
const INDUSTRIES = [
  "SaaS",
  "Fintech",
  "Healthcare",
  "Manufacturing",
  "Education",
  "Retail",
];

// Names and phone formats per country, so an Indian company has Indian staff and +91 numbers.
const COUNTRIES = {
  India: {
    f: fakerEN_IN,
    code: "+91",
    digits: 10,
    cities: ["Bengaluru", "Mumbai", "Pune", "Hyderabad", "Delhi"],
  },
  USA: {
    f: fakerEN_US,
    code: "+1",
    digits: 10,
    cities: ["New York", "Austin", "San Francisco", "Boston"],
  },
  UK: {
    f: fakerEN_GB,
    code: "+44",
    digits: 10,
    cities: ["London", "Manchester", "Edinburgh"],
  },
  Singapore: { f: faker, code: "+65", digits: 8, cities: ["Singapore"] },
  UAE: { f: faker, code: "+971", digits: 9, cities: ["Dubai", "Abu Dhabi"] },
};

const C_LEVEL = {
  Sales: "Chief Revenue Officer",
  Marketing: "Chief Marketing Officer",
  Engineering: "Chief Technology Officer",
  HR: "Chief People Officer",
  Finance: "Chief Financial Officer",
  Operations: "Chief Operating Officer",
};

function titleFor(seniority, dept) {
  switch (seniority) {
    case "Intern":
      return `${dept} Intern`;
    case "Associate":
      return `${dept} Associate`;
    case "Manager":
      return `${dept} Manager`;
    case "Director":
      return `Director of ${dept}`;
    case "VP":
      return `VP of ${dept}`;
    case "C-Level":
      return C_LEVEL[dept];
  }
}

const slug = (s) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

// 40 companies first, then people point at them: lets several people share one company,
// and keeps company facts identical for everyone who works there.
const companies = Array.from({ length: 40 }, () => {
  const hqCountry = faker.helpers.arrayElement(Object.keys(COUNTRIES));
  const name = faker.company.name();
  return {
    name,
    domain: `${slug(name).split("-")[0]}.example`, // .example is reserved, so it can never be a real site
    industry: faker.helpers.arrayElement(INDUSTRIES),
    workforceSize: faker.number.int({ min: 10, max: 5000 }),
    hqCountry,
    hqCity: faker.helpers.arrayElement(COUNTRIES[hqCountry].cities),
  };
});

const people = Array.from({ length: 200 }, (_, i) => {
  const company = faker.helpers.arrayElement(companies);
  const { f, code, digits } = COUNTRIES[company.hqCountry];
  const first = f.person.firstName();
  const last = f.person.lastName();
  const department = faker.helpers.arrayElement(DEPARTMENTS);
  const seniority = faker.helpers.arrayElement(SENIORITIES);
  return {
    id: `p_${String(i + 1).padStart(3, "0")}`,
    fullName: `${first} ${last}`,
    title: titleFor(seniority, department),
    department,
    seniority,
    linkedinUrl: `https://www.linkedin.com/in/${slug(`${first} ${last}`)}-${faker.string.alphanumeric(6).toLowerCase()}`,
    // ~10% have no email / no phone, which is what makes unlock return 422.
    email: faker.datatype.boolean(0.9)
      ? `${slug(first)}.${slug(last)}@${company.domain}`
      : null,
    phone: faker.datatype.boolean(0.9)
      ? `${code} ${faker.string.numeric({ length: digits, allowLeadingZeros: false })}`
      : null,
    company,
  };
});

// Self-check: the data must match the contract in plan.md, or the script fails loudly.
assert.equal(people.length, 200);
assert.equal(new Set(people.map((p) => p.id)).size, 200, "ids must be unique");
for (const p of people) {
  assert.ok(SENIORITIES.includes(p.seniority), p.id);
  assert.ok(DEPARTMENTS.includes(p.department), p.id);
  assert.ok(INDUSTRIES.includes(p.company.industry), p.id);
  assert.ok(p.company.hqCountry in COUNTRIES, p.id);
  assert.ok(p.email === null || p.email.includes("@"), p.id);
  assert.ok(typeof p.title === "string" && p.title.length > 0, p.id);
}
const noEmail = people.filter((p) => p.email === null).length;
const noPhone = people.filter((p) => p.phone === null).length;
assert.ok(
  noEmail > 5 && noEmail < 40 && noPhone > 5 && noPhone < 40,
  "about 10% nulls",
);

mkdirSync("src/data", { recursive: true });
writeFileSync("src/data/people.json", JSON.stringify(people, null, 2) + "\n");
console.log(
  `Wrote ${people.length} people (${noEmail} without email, ${noPhone} without phone).`,
);
