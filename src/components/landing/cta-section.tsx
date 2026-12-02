import Link from "next/link";
import { cn } from "@/lib/utils";

export function CtaSection() {
  return (
    <section className="py-16 sm:py-20">
      <div className="container mx-auto px-4">
        <div className="rounded-2xl border border-border bg-card px-6 py-12 text-center shadow-sm sm:px-12">
          <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
            Ready to compare?
          </h2>
          <p className="mx-auto mt-3 max-w-lg text-muted-foreground">
            Jump into the price radar and sort countries by estimated total cost for
            your selected model.
          </p>
          <Link
            href="/porovnanie"
            className={cn(
              "mt-8 inline-flex h-10 items-center justify-center rounded-lg bg-primary px-6 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90",
            )}
          >
            Start comparing
          </Link>
        </div>
      </div>
    </section>
  );
}
