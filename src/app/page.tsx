import { Suspense } from "react";
import { Lookup, LookupLoading } from "@/components/lookup/lookup";

// This page is a Server Component. <Lookup /> is a Client Component because it
// reads the URL with useSearchParams, and Next needs a Suspense boundary around that.
export default function Home() {
  return (
    <Suspense fallback={<LookupLoading />}>
      <Lookup />
    </Suspense>
  );
}
