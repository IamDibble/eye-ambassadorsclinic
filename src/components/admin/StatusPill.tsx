import { orderStatusLabel } from "@/lib/types";

export function StatusPill({ status }: { status: string }) {
  return <span className={`pill pill-${status}`}>{orderStatusLabel(status)}</span>;
}
