import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "TCO calculator",
  description: "Total cost of ownership for electric vehicles — coming soon.",
};

export default function TcoPage() {
  return (
    <main className="container mx-auto px-4 py-16 max-w-2xl">
      <h1 className="text-3xl font-bold tracking-tight">TCO calculator</h1>
      <p className="mt-4 text-muted-foreground">
        Full total cost of ownership comparison (energy, insurance, depreciation, and more) is
        planned for the next milestone. Use the{" "}
        <a href="/porovnanie" className="text-primary underline underline-offset-4">
          price radar
        </a>{" "}
        for purchase-price comparison today.
      </p>
    </main>
  );
}
