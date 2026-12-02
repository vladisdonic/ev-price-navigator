"use client";

import { useState } from "react";
import type { PriceComparison } from "@/lib/calculations/pricing";
import { formatEUR, formatPercent } from "@/lib/utils/formatters";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { PriceDetailDialog } from "@/components/price-comparator/price-detail-dialog";
import { cn } from "@/lib/utils";

export function PriceTable({
  comparisons,
  homeCountry,
}: {
  comparisons: PriceComparison[];
  homeCountry: string;
}) {
  const [detail, setDetail] = useState<PriceComparison | null>(null);

  return (
    <>
      <div className="rounded-lg border border-border overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Country</TableHead>
              <TableHead className="text-right">List price</TableHead>
              <TableHead className="text-right">Excl. VAT</TableHead>
              <TableHead className="text-right">VAT</TableHead>
              <TableHead className="text-right">Registration</TableHead>
              <TableHead className="text-right">Transport / import</TableHead>
              <TableHead className="text-right font-medium">Total</TableHead>
              <TableHead className="text-right">vs home</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {comparisons.map((row) => {
              const isHome = row.countryCode === homeCountry;
              const savings = row.savingsVsHomeEUR;
              return (
                <TableRow
                  key={row.countryCode}
                  className={cn(
                    "cursor-pointer hover:bg-muted/50",
                    isHome && "bg-muted/30",
                  )}
                  onClick={() => setDetail(row)}
                >
                  <TableCell className="font-medium">
                    {row.flag} {row.countryName}
                    {isHome ? (
                      <span className="ml-2 text-xs text-muted-foreground">(home)</span>
                    ) : null}
                  </TableCell>
                  <TableCell className="text-right font-mono tabular-nums">
                    {formatEUR(row.listPriceEUR)}
                  </TableCell>
                  <TableCell className="text-right font-mono tabular-nums text-muted-foreground">
                    {formatEUR(row.listPriceExclVATEUR)}
                  </TableCell>
                  <TableCell className="text-right">{formatPercent(row.vatRate)}</TableCell>
                  <TableCell className="text-right font-mono tabular-nums">
                    {formatEUR(row.registrationEUR)}
                  </TableCell>
                  <TableCell className="text-right font-mono tabular-nums">
                    {formatEUR(row.transportImportEUR)}
                  </TableCell>
                  <TableCell className="text-right font-mono font-medium tabular-nums">
                    {formatEUR(row.totalCostEUR)}
                  </TableCell>
                  <TableCell
                    className={cn(
                      "text-right font-mono tabular-nums",
                      !isHome &&
                        savings > 0 &&
                        "text-emerald-600 dark:text-emerald-400",
                      !isHome &&
                        savings < 0 &&
                        "text-red-600 dark:text-red-400",
                    )}
                  >
                    {isHome
                      ? "—"
                      : `${savings >= 0 ? "+" : ""}${formatEUR(savings)}`}
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>
      <PriceDetailDialog row={detail} open={!!detail} onOpenChange={(o) => !o && setDetail(null)} />
    </>
  );
}
