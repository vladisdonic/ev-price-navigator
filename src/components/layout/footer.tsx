import Link from "next/link";

export function Footer() {
  return (
    <footer className="border-t border-border bg-muted/30">
      <div className="container mx-auto flex flex-col gap-6 px-4 py-10 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="font-semibold">EVPricer</p>
          <p className="mt-1 text-sm text-muted-foreground">
            Compare EV list prices and ownership costs across Europe.
          </p>
        </div>
        <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
          <Link href="/porovnanie" className="hover:text-foreground">
            Price radar
          </Link>
          <Link href="/tco" className="hover:text-foreground">
            TCO calculator
          </Link>
          <a
            href="https://github.com/vladisdonic/ev-price-navigator"
            className="hover:text-foreground"
            rel="noopener noreferrer"
          >
            GitHub
          </a>
        </div>
      </div>
    </footer>
  );
}
