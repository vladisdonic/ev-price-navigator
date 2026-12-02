import Link from "next/link";
import { cn } from "@/lib/utils";

export function HeroSection() {
  return (
    <section className="relative overflow-hidden border-b border-border">
      <div className="container mx-auto px-4 py-20 sm:py-28">
        <p className="text-sm font-medium uppercase tracking-widest text-muted-foreground">
          European EV intelligence
        </p>
        <h1 className="mt-4 max-w-3xl text-4xl font-bold tracking-tight sm:text-5xl md:text-6xl">
          Buy your next EV where it&apos;s{" "}
          <span className="text-primary">actually cheapest</span>.
        </h1>
        <p className="mt-6 max-w-xl text-lg text-muted-foreground">
          List prices, VAT, registration, and import-style costs in one view — built
          for buyers in Central Europe and beyond.
        </p>
        <div className="mt-10 flex flex-col gap-3 sm:flex-row">
          <Link
            href="/porovnanie"
            className={cn(
              "inline-flex h-10 items-center justify-center rounded-lg bg-primary px-5 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90",
            )}
          >
            Open price radar
          </Link>
          <Link
            href="/tco"
            className="inline-flex h-10 items-center justify-center rounded-lg border border-border bg-background px-5 text-sm font-medium transition-colors hover:bg-muted"
          >
            TCO calculator
          </Link>
        </div>
      </div>
    </section>
  );
}
