import { T } from "./t";

const KEY = { open: "statusOpen", booked: "statusBooked", closed: "statusClosed" } as const;

export function StatusLine({ status }: { status?: keyof typeof KEY | null }) {
  return (
    <p className="flex items-center gap-2 text-[15px] text-muted">
      <span aria-hidden="true" className="h-2 w-2 rounded-full bg-accent-fill" />
      <T k={KEY[status ?? "open"] ?? "statusOpen"} />
    </p>
  );
}
