"use client";

import type { EVModelDTO } from "@/lib/types/serialized";

export function ModelSelector({
  models,
  value,
  onChange,
}: {
  models: EVModelDTO[];
  value: string;
  onChange: (id: string) => void;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor="model-select" className="text-sm font-medium text-muted-foreground">
        Model
      </label>
      <select
        id="model-select"
        className="flex h-9 w-full max-w-xs rounded-lg border border-input bg-background px-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/40"
        value={value}
        onChange={(e) => onChange(e.target.value)}
      >
        {models.map((m) => (
          <option key={m.id} value={m.id}>
            {m.brand} {m.model} — {m.variant}
          </option>
        ))}
      </select>
    </div>
  );
}
