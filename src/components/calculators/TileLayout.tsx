import * as React from "react";
import { tileLayout } from "@/lib/calc/tile-layout.js";
import { fmt } from "@/lib/calc/util.js";

type Props = { lengthFt: number; widthFt: number; tileLengthIn: number; tileWidthIn: number; groutIn: number; offset: boolean };

export default function TileLayout(props: Props) {
  let plans;
  try {
    plans = [false, true].map((centered) => ({ centered, r: tileLayout({ ...props, centered }) }));
  } catch {
    return null;
  }
  if (plans.some((p) => !p.r)) return <p className="text-muted-foreground text-sm">This floor has too many tiles to draw. Draw one room at a time.</p>;

  return (
    <div className="grid gap-6 sm:grid-cols-2">
      {plans.map(({ centered, r }) => {
        const title = centered ? "Balanced edge cuts" : "Started in one corner";
        const stroke = Math.max(r!.lengthIn, r!.widthIn) / 500;
        return (
          <figure key={title} className="min-w-0">
            <figcaption className="mb-2 text-sm font-medium">{title}</figcaption>
            <svg viewBox={`0 0 ${r!.lengthIn} ${r!.widthIn}`} role="img" className="max-h-96 w-full"
              aria-label={`${title}: ${r!.full} full tiles and ${r!.cut} cut pieces, narrowest ${fmt(r!.narrowestIn, 1)} inches`}>
              {r!.pieces.map((p, i) => (
                <rect key={i} x={p.x} y={p.y} width={p.w} height={p.h} strokeWidth={stroke}
                  fill={p.cut ? "var(--brand-soft)" : "var(--muted)"} stroke="var(--foreground)" />
              ))}
            </svg>
            <p className="text-muted-foreground mt-2 text-sm">
              {r!.full} full tiles, {r!.cut} cut pieces (shaded). Narrowest piece: {fmt(r!.narrowestIn, 1)} in.
            </p>
          </figure>
        );
      })}
    </div>
  );
}
