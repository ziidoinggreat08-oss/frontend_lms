"use client";

interface SkeletonTableProps {
  rows?: number;
  cols?: number;
}

export function SkeletonTable({ rows = 5, cols = 5 }: SkeletonTableProps) {
  return (
    <div className="overflow-hidden rounded-xl border border-line bg-surface">
      <div className="border-b border-line bg-surface-muted/70 px-4 py-3 grid gap-4" style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}>
        {Array.from({ length: cols }).map((_, idx) => (
          <div key={idx} className="h-3 w-20 rounded bg-surface-subtle animate-pulse" />
        ))}
      </div>
      <div className="divide-y divide-line-subtle">
        {Array.from({ length: rows }).map((_, rIdx) => (
          <div
            key={rIdx}
            className="px-4 py-3.5 grid gap-4"
            style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}
          >
            {Array.from({ length: cols }).map((_, cIdx) => (
              <div
                key={cIdx}
                className="h-3.5 rounded bg-surface-muted animate-pulse"
                style={{ width: cIdx === 0 ? "60%" : cIdx === cols - 1 ? "45%" : "80%" }}
              />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
