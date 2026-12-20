import type { FoodNeed, FoodPledgeStatus } from "../types";

// quantityFulfilled is the reserved total, including delivered pledges.
export function remaining(
  need: Pick<FoodNeed, "quantityRequired" | "quantityFulfilled">,
) {
  return Math.max(0, need.quantityRequired - need.quantityFulfilled);
}

export function isActive(status: FoodPledgeStatus) {
  return status === "PENDING" || status === "CONFIRMED";
}

// Preserve the local calendar day on the way to the API, even across DST.
// A proposed day is optional when no future date fits before the deadline.
export function proposedTime(day: Date, deadline?: string, now = new Date()) {
  const start = new Date(day);
  start.setHours(0, 0, 0, 0);
  const end = new Date(start);
  end.setHours(23, 59, 59, 999);
  const noon = new Date(start);
  noon.setHours(12, 0, 0, 0);
  const latest = Math.min(
    end.getTime(),
    deadline ? Date.parse(deadline) : Infinity,
  );
  const earliest = Math.max(start.getTime(), now.getTime() + 60000);
  if (!(earliest <= latest)) return null;
  return new Date(Math.min(latest, Math.max(noon.getTime(), earliest)));
}

export function canPledge(
  need: Pick<
    FoodNeed,
    "status" | "quantityRequired" | "quantityFulfilled" | "deadline"
  >,
  quantity: number,
  now = Date.now(),
) {
  return (
    need.status === "OPEN" &&
    (!need.deadline || Date.parse(need.deadline) > now) &&
    Number.isInteger(quantity) &&
    quantity > 0 &&
    quantity <= remaining(need)
  );
}
