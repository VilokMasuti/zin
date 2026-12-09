"use client";

import { AnimatePresence, motion } from "motion/react";
import { ExternalLinkIcon, LoaderCircleIcon, LockIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import type { PublicPerson } from "@/types/api";

type Props = {
  people: PublicPerson[];
  unlocking: string;
  noCredits: boolean;
  onUnlock: (person: PublicPerson, field: "email" | "phone") => void;
};

export function ResultsTable({ people, unlocking, noCredits, onUnlock }: Props) {
  return (
    <>
      {/* desktop */}
      <table className="hidden w-full table-fixed text-sm lg:table">
        <thead>
          <tr className="border-b border-border text-left text-muted-foreground">
            <th className="w-[24%] px-6 py-2.5 font-medium">Name</th>
            <th className="w-[24%] px-4 py-2.5 font-medium">Company</th>
            <th className="w-[29%] px-4 py-2.5 font-medium">Email</th>
            <th className="w-[23%] px-4 py-2.5 font-medium">Phone</th>
          </tr>
        </thead>
        <tbody>
          {people.map((person, index) => (
            <motion.tr
              key={person.id}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25, delay: index * 0.03 }}
              className="border-b border-border hover:bg-muted/50"
            >
              <td className="px-6 py-3">
                <PersonInfo person={person} />
              </td>
              <td className="px-4 py-3">
                <CompanyInfo person={person} />
              </td>
              <td className="px-4 py-3">
                <Contact person={person} field="email" unlocking={unlocking} noCredits={noCredits} onUnlock={onUnlock} />
              </td>
              <td className="px-4 py-3">
                <Contact person={person} field="phone" unlocking={unlocking} noCredits={noCredits} onUnlock={onUnlock} />
              </td>
            </motion.tr>
          ))}
        </tbody>
      </table>

      {/* mobile */}
      <ul className="lg:hidden">
        {people.map((person, index) => (
          <motion.li
            key={person.id}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25, delay: index * 0.03 }}
            className="flex flex-col gap-3 border-b border-border px-4 py-4"
          >
            <PersonInfo person={person} />
            <CompanyInfo person={person} />
            <div className="flex flex-col gap-2 rounded-md border border-border p-3">
              <Contact person={person} field="email" unlocking={unlocking} noCredits={noCredits} onUnlock={onUnlock} />
              <Contact person={person} field="phone" unlocking={unlocking} noCredits={noCredits} onUnlock={onUnlock} />
            </div>
          </motion.li>
        ))}
      </ul>
    </>
  );
}

function PersonInfo({ person }: { person: PublicPerson }) {
  const initials = person.fullName
    .split(" ")
    .map((word) => word[0])
    .join("")
    .slice(0, 2);

  return (
    <div className="flex items-center gap-3">
      <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-muted text-xs font-medium text-muted-foreground">
        {initials}
      </span>
      <div className="min-w-0">
        <div className="flex items-center gap-1.5">
          <span className="font-medium">{person.fullName}</span>
          <a
            href={person.linkedinUrl}
            target="_blank"
            rel="noreferrer"
            aria-label={person.fullName + " on LinkedIn"}
            className="rounded text-muted-foreground hover:text-foreground"
          >
            <ExternalLinkIcon className="size-3.5" />
          </a>
        </div>
        <p className="text-sm text-muted-foreground">{person.title}</p>
      </div>
    </div>
  );
}

function CompanyInfo({ person }: { person: PublicPerson }) {
  const company = person.company;
  let location = company.hqCity + ", " + company.hqCountry;
  if (company.hqCity === company.hqCountry) location = company.hqCity;

  return (
    <div className="text-sm">
      <p>{company.name}</p>
      <p className="text-muted-foreground">
        {company.industry} · {company.workforceSize.toLocaleString("en-IN")} employees
      </p>
      <p className="text-muted-foreground">{location}</p>
    </div>
  );
}

type ContactProps = {
  person: PublicPerson;
  field: "email" | "phone";
  unlocking: string;
  noCredits: boolean;
  onUnlock: (person: PublicPerson, field: "email" | "phone") => void;
};

function Contact({ person, field, unlocking, noCredits, onUnlock }: ContactProps) {
  const value = person[field];
  const isUnlocked = field === "email" ? person.emailUnlocked : person.phoneUnlocked;
  const isLoading = unlocking === person.id + ":" + field;

  let state = "hidden";
  if (isUnlocked && value) state = "found";
  if (isUnlocked && !value) state = "missing";

  return (
    <div className="flex items-center gap-2 text-sm">
      <span className="w-12 shrink-0 text-muted-foreground lg:hidden">{field === "email" ? "Email" : "Phone"}</span>

      {/* small blur when the masked value changes to the real one */}
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={state}
          initial={{ opacity: 0, filter: "blur(3px)" }}
          animate={{ opacity: 1, filter: "blur(0px)" }}
          exit={{ opacity: 0, filter: "blur(3px)" }}
          transition={{ duration: 0.2 }}
          className="flex min-w-0 flex-1 items-center justify-between gap-2"
        >
          {state === "found" && <span className="truncate">{value}</span>}
          {state === "missing" && <span className="text-muted-foreground">Not available</span>}
          {state === "hidden" && (
            <>
              <span className="truncate text-muted-foreground">{value}</span>
              <Button
                size="xs"
                variant="secondary"
                className="bg-accent text-accent-foreground hover:bg-accent/70"
                disabled={unlocking !== "" || noCredits}
                onClick={() => onUnlock(person, field)}
                aria-label={"Unlock " + field + " for " + person.fullName}
              >
                {isLoading ? <LoaderCircleIcon className="animate-spin" /> : <LockIcon />}
                Unlock
              </Button>
            </>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

export function ResultsSkeleton() {
  return (
    <div>
      {[1, 2, 3, 4, 5, 6].map((row) => (
        <div key={row} className="flex items-center gap-3 border-b border-border px-6 py-4">
          <Skeleton className="size-8 rounded-full" />
          <div className="flex flex-1 flex-col gap-2">
            <Skeleton className="h-3.5 w-40" />
            <Skeleton className="h-3 w-28" />
          </div>
          <Skeleton className="hidden h-3.5 w-48 lg:block" />
          <Skeleton className="hidden h-3.5 w-32 lg:block" />
        </div>
      ))}
    </div>
  );
}
