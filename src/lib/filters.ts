import type { SearchBody } from "@/types/api";

// all filters are kept in the url so refresh / sharing the link works
export type Filters = {
  q: string;
  industry: string[];
  country: string[];
  department: string[];
  seniority: string[];
  size: string; // like "51-200"
  page: number;
};

export function readFilters(params: URLSearchParams): Filters {
  return {
    q: params.get("q") || "",
    industry: params.getAll("industry"),
    country: params.getAll("country"),
    department: params.getAll("department"),
    seniority: params.getAll("seniority"),
    size: params.get("size") || "",
    page: Number(params.get("page")) || 1,
  };
}

export function toQueryString(filters: Filters) {
  const params = new URLSearchParams();

  if (filters.q) params.set("q", filters.q);
  for (const item of filters.industry) params.append("industry", item);
  for (const item of filters.country) params.append("country", item);
  for (const item of filters.department) params.append("department", item);
  for (const item of filters.seniority) params.append("seniority", item);
  if (filters.size) params.set("size", filters.size);
  if (filters.page > 1) params.set("page", String(filters.page));

  return params.toString();
}

export function toSearchBody(filters: Filters): SearchBody {
  let min;
  let max;
  if (filters.size) {
    min = Number(filters.size.split("-")[0]);
    max = Number(filters.size.split("-")[1]);
  }

  return {
    company_filters: {
      industry: filters.industry,
      workforce_size: { min, max },
      company_hq_location: { country: filters.country },
    },
    people_filters: {
      department: filters.department,
      seniority: filters.seniority,
    },
    q: filters.q,
    page: filters.page,
    count: 10,
  };
}
