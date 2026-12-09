"use client";

import { AnimatePresence, motion } from "motion/react";

export function Header({ credits }: { credits: number | null }) {
  return (
    <>
      <header className="flex h-14 items-center justify-between gap-4 border-b border-border bg-card px-4 lg:px-6">
        <div className="flex items-center gap-3">
          <span className="font-semibold">People Lookup</span>
          <span className="hidden rounded-md bg-muted px-2 py-0.5 text-xs text-muted-foreground sm:inline">
            Concept demo · fake data
          </span>
        </div>

        <div className="flex items-center gap-2 text-sm" aria-live="polite">
          <span className="size-2 rounded-full bg-primary" />
          {/* number slides down when a credit gets used */}
          <span className="inline-flex overflow-hidden font-medium tabular-nums">
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.span
                key={credits}
                initial={{ y: -12, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: 12, opacity: 0 }}
                transition={{ duration: 0.25, ease: "easeOut" }}
              >
                {credits ?? "–"}
              </motion.span>
            </AnimatePresence>
          </span>
          <span className="text-muted-foreground">credits left</span>
        </div>
      </header>
      <p className="border-b border-border px-4 py-1.5 text-xs text-muted-foreground sm:hidden">
        Concept demo · fake data
      </p>
    </>
  );
}
