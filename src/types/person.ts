export type Seniority =
  | "Intern"
  | "Associate"
  | "Manager"
  | "Director"
  | "VP"
  | "C-Level";

export type Department =
  | "Sales"
  | "Marketing"
  | "Engineering"
  | "HR"
  | "Finance"
  | "Operations";

export type Industry =
  | "SaaS"
  | "Fintech"
  | "Healthcare"
  | "Manufacturing"
  | "Education"
  | "Retail";

export type Country = "India" | "USA" | "UK" | "Singapore" | "UAE";

export interface Person {
  id: string;
  title: string;
  linkedinUrl: string;
  fullName: string;
  email: string | null;
  phone: string | null;
  seniority: Seniority;
  department: Department;

  company: {
    name: string;
    domain: string;
    industry: Industry;
    workforceSize: number;
    hqCountry: Country;
    hqCity: string;
  };
}
