import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "EV subsidies in Europe",
  description: "Overview of purchase incentives and subsidies — expanding soon.",
};

export default function DotaciePage() {
  return (
    <main className="container mx-auto px-4 py-16 max-w-2xl">
      <h1 className="text-3xl font-bold tracking-tight">Subsidies</h1>
      <p className="mt-4 text-muted-foreground">
        Country-level subsidy cards and filters will be added in a later iteration. Subsidy
        amounts for your home country can already be toggled in the{" "}
        <a href="/porovnanie" className="text-primary underline underline-offset-4">
          price radar
        </a>
        .
      </p>
    </main>
  );
}
