import { BarChart3, Globe2, LineChart } from "lucide-react";

const steps = [
  {
    title: "Pick a model",
    body: "Choose from tracked EV models with comparable specs.",
    icon: BarChart3,
  },
  {
    title: "Set your home country",
    body: "We align prices and add cross-border costs relevant to you.",
    icon: Globe2,
  },
  {
    title: "Compare totals",
    body: "See estimated all-in cost and savings versus buying locally.",
    icon: LineChart,
  },
];

export function HowItWorks() {
  return (
    <section className="border-b border-border py-16 sm:py-20">
      <div className="container mx-auto px-4">
        <h2 className="text-center text-2xl font-bold tracking-tight sm:text-3xl">
          How it works
        </h2>
        <p className="mx-auto mt-3 max-w-2xl text-center text-muted-foreground">
          Transparent, data-first comparison — no dealership login required.
        </p>
        <ul className="mt-12 grid gap-8 sm:grid-cols-3">
          {steps.map((s) => (
            <li key={s.title} className="flex flex-col items-center text-center">
              <span className="flex size-12 items-center justify-center rounded-full bg-primary/10 text-primary">
                <s.icon className="size-6" aria-hidden />
              </span>
              <h3 className="mt-4 font-semibold">{s.title}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{s.body}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
