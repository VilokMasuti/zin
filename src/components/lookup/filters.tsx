"use client";

import { Checkbox } from "@/components/ui/checkbox";
import type { Filters } from "@/lib/filters";
import { COMPANY_SIZES, COUNTRIES, DEPARTMENTS, INDUSTRIES, SENIORITIES } from "@/lib/options";

type Props = {
  filters: Filters;
  onChange: (filters: Filters) => void;
};

export function FilterList({ filters, onChange }: Props) {
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <label htmlFor="company-size" className="text-sm font-medium">
          Company size
        </label>
        <select
          id="company-size"
          value={filters.size}
          onChange={(e) => onChange({ ...filters, size: e.target.value })}
          className="h-9 rounded-md border border-input bg-card px-2 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/30"
        >
          {COMPANY_SIZES.map((size) => (
            <option key={size.value} value={size.value}>
              {size.label}
            </option>
          ))}
        </select>
      </div>

      <CheckboxGroup
        title="Seniority"
        options={SENIORITIES}
        selected={filters.seniority}
        onChange={(seniority) => onChange({ ...filters, seniority })}
      />
      <CheckboxGroup
        title="Department"
        options={DEPARTMENTS}
        selected={filters.department}
        onChange={(department) => onChange({ ...filters, department })}
      />
      <CheckboxGroup
        title="Industry"
        options={INDUSTRIES}
        selected={filters.industry}
        onChange={(industry) => onChange({ ...filters, industry })}
      />
      <CheckboxGroup
        title="Company location"
        options={COUNTRIES}
        selected={filters.country}
        onChange={(country) => onChange({ ...filters, country })}
      />
    </div>
  );
}

type GroupProps = {
  title: string;
  options: string[];
  selected: string[];
  onChange: (selected: string[]) => void;
};

function CheckboxGroup({ title, options, selected, onChange }: GroupProps) {
  function toggle(option: string, checked: boolean) {
    if (checked) {
      onChange([...selected, option]);
    } else {
      onChange(selected.filter((item) => item !== option));
    }
  }

  return (
    <fieldset>
      <legend className="mb-1 text-sm font-medium">{title}</legend>
      {options.map((option) => (
        <label key={option} className="-mx-2 flex cursor-pointer items-center gap-2.5 rounded-md px-2 py-1.5 text-sm hover:bg-muted">
          <Checkbox checked={selected.includes(option)} onCheckedChange={(checked) => toggle(option, checked)} />
          {option}
        </label>
      ))}
    </fieldset>
  );
}
