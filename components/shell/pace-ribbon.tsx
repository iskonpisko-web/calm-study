import type { SessionPlan } from "@/types";

// Drawn to a shared 30-minute scale so a shorter day visibly looks shorter.
export function PaceRibbon({ plan, label }: { plan: Pick<SessionPlan, "minutes" | "breakMinutes">; label?: string }) {
  const total = Math.max(30, plan.minutes + plan.breakMinutes);
  const width = (m: number) => ({ width: `${(m / total) * 100}%` });
  return (
    <figure>
      {label && <figcaption className="mb-1 text-sm font-medium">{label}</figcaption>}
      <div className="flex h-4 w-full overflow-hidden rounded-full bg-wash" aria-hidden>
        <div className="bg-iris" style={width(plan.minutes)} />
        <div className="bg-peach" style={width(plan.breakMinutes)} />
      </div>
      <p className="mt-1 text-sm text-slate">
        {plan.minutes} min study, then {plan.breakMinutes} min break
      </p>
    </figure>
  );
}
