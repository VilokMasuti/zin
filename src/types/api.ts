import type { Person } from "@/types/person";

// same as Person, but email/phone are masked unless unlocked
export type PublicPerson = Person & {
  emailUnlocked: boolean;
  phoneUnlocked: boolean;
};

export type SearchBody = {
  company_filters: {
    industry: string[];
    workforce_size: { min?: number; max?: number };
    company_hq_location: { country: string[] };
  };
  people_filters: {
    department: string[];
    seniority: string[];
  };
  q: string;
  page: number;
  count: number;
};

export type SearchResponse = {
  data: PublicPerson[];
  page: number;
  count: number;
  total: number;
  credits_left: number;
};

export type UnlockResponse = {
  person: PublicPerson;
  credits_left: number;
};
