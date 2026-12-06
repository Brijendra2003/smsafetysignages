/** 14-day leads bar chart, plain CSS so it renders instantly with no chart library to download. */
export function LeadsChart({ data }: { data: { day: string; label: string; count: number }[] }) {
  const max = Math.max(1, ...data.map((d) => d.count));
  const total = data.reduce((s, d) => s + d.count, 0);
  return (
    <div>
      <p className="mb-4 text-sm text-ink-500">
        <strong className="font-display text-2xl text-brand-900">{total}</strong> leads in the last 14 days
      </p>
      <div className="flex h-44 items-end gap-1.5" role="img" aria-label={`Leads per day: ${data.map((d) => `${d.label} ${d.count}`).join(", ")}`}>
        {data.map((d, i) => (
          <div key={d.day} className="group relative flex h-full flex-1 flex-col justify-end">
            <span className="pointer-events-none absolute -top-1 left-1/2 z-10 -translate-x-1/2 -translate-y-full whitespace-nowrap rounded bg-brand-900 px-2 py-1 text-[11px] font-semibold text-white opacity-0 transition group-hover:opacity-100">
              {d.label}: {d.count}
            </span>
            <div
              className={`w-full rounded-t-md transition-all ${i === data.length - 1 ? "bg-accent-500" : "bg-brand-200 group-hover:bg-brand-400"}`}
              style={{ height: `${Math.max(3, (d.count / max) * 100)}%` }}
            />
          </div>
        ))}
      </div>
      <div className="mt-2 flex justify-between text-[11px] text-ink-400">
        <span>{data[0]?.label}</span>
        <span>Today</span>
      </div>
    </div>
  );
}
