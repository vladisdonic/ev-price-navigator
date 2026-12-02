"use client";

import type { PriceComparison } from "@/lib/calculations/pricing";
import { formatEUR, formatPercent } from "@/lib/utils/formatters";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export function PriceDetailDialog({
  row,
  open,
  onOpenChange,
}: {
  row: PriceComparison | null;
  open: boolean;
  onOpenChange: (o: boolean) => void;
}) {
  if (!row) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>
            {row.flag} {row.countryName}
          </DialogTitle>
        </DialogHeader>
        <dl className="grid grid-cols-2 gap-2 text-sm">
          <dt className="text-muted-foreground">List price (incl. VAT)</dt>
          <dd className="text-right font-mono tabular-nums">{formatEUR(row.listPriceEUR)}</dd>
          <dt className="text-muted-foreground">List price (excl. VAT)</dt>
          <dd className="text-right font-mono tabular-nums">{formatEUR(row.listPriceExclVATEUR)}</dd>
          <dt className="text-muted-foreground">VAT rate</dt>
          <dd className="text-right">{formatPercent(row.vatRate)}</dd>
          <dt className="text-muted-foreground">Registration (estimate)</dt>
          <dd className="text-right font-mono tabular-nums">{formatEUR(row.registrationEUR)}</dd>
          <dt className="text-muted-foreground">Transport / import (estimate)</dt>
          <dd className="text-right font-mono tabular-nums">{formatEUR(row.transportImportEUR)}</dd>
          <dt className="text-muted-foreground">Subsidy applied</dt>
          <dd className="text-right font-mono tabular-nums">{formatEUR(row.subsidyEUR)}</dd>
          <dt className="font-medium">Estimated total</dt>
          <dd className="text-right font-mono font-medium tabular-nums">
            {formatEUR(row.totalCostEUR)}
          </dd>
          <dt className="text-muted-foreground">vs. home (savings if +)</dt>
          <dd
            className={`text-right font-mono tabular-nums ${
              row.savingsVsHomeEUR > 0
                ? "text-emerald-600 dark:text-emerald-400"
                : row.savingsVsHomeEUR < 0
                  ? "text-red-600 dark:text-red-400"
                  : ""
            }`}
          >
            {row.savingsVsHomeEUR >= 0 ? "+" : ""}
            {formatEUR(row.savingsVsHomeEUR)}
          </dd>
        </dl>
      </DialogContent>
    </Dialog>
  );
}
