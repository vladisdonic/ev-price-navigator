"use client";

import type { Country } from "@/lib/types/models";

export function CountrySelector({
  countries,
  value,
  onChange,
  label = "Home country",
}: {
  countries: Country[];
  value: string;
  onChange: (id: string) => void;
  label?: string;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor="country-select" className="text-sm font-medium text-muted-foreground">
        {label}
      </label>
      <select
        id="country-select"
        className="flex h-9 w-full max-w-xs rounded-lg border border-input bg-background px-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/40"
        value={value}
        onChange={(e) => onChange(e.target.value)}
      >
        {countries.map((c) => (
          <option key={c.id} value={c.id}>
            {c.flag} {c.name}
          </option>
        ))}
      </select>
    </div>
  );
}
