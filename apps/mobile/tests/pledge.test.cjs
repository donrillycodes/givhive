const { test } = require("node:test");
const assert = require("node:assert/strict");
process.env.TZ = "America/Winnipeg";
const {
  canPledge,
  isActive,
  proposedTime,
  remaining,
} = require("../lib/pledge.ts");
const open = { status: "OPEN", quantityRequired: 50, quantityFulfilled: 32 };
test("reservations count against the remaining capacity", () => {
  assert.equal(remaining(open), 18);
  assert.equal(remaining({ ...open, quantityFulfilled: 51 }), 0);
  assert.equal(canPledge(open, 18), true);
  for (const n of [-1, 0, 0.5, NaN, 19, Infinity])
    assert.equal(canPledge(open, n), false);
});
test("closed, expired and fully reserved requests cannot be submitted", () => {
  for (const status of ["CLOSED", "EXPIRED", "FULFILLED"])
    assert.equal(canPledge({ ...open, status }, 1), false);
  assert.equal(canPledge({ ...open, quantityFulfilled: 50 }, 1), false);
  assert.equal(
    canPledge(
      { ...open, deadline: "2026-01-10T10:00Z" },
      1,
      Date.parse("2026-01-10T10:00Z"),
    ),
    false,
  );
});
test("only pending and confirmed pledges appear in Active", () => {
  for (const s of ["CONFIRMED", "PENDING"]) assert.equal(isActive(s), true);
  for (const s of ["EXPIRED", "FULFILLED", "CANCELLED"])
    assert.equal(isActive(s), false);
});
test("local drop-off days round trip across both Winnipeg clock changes", () => {
  const now = new Date(2026, 0, 1);
  for (const day of [new Date(2027, 2, 14), new Date(2027, 10, 7)]) {
    const stored = new Date(proposedTime(day, undefined, now).toISOString());
    assert.equal(stored.toDateString(), day.toDateString());
    assert.equal(stored.getHours(), 12);
  }
});
test("today stays in the future and never exceeds the deadline", () => {
  const now = new Date(2027, 0, 16, 17);
  const deadline = new Date(2027, 0, 16, 18).toISOString();
  const at = proposedTime(now, deadline, now);
  assert.ok(at > now && at <= new Date(deadline));
  assert.equal(proposedTime(new Date(2027, 0, 17), deadline, now), null);
  assert.equal(proposedTime(new Date(2027, 0, 15), undefined, now), null);
  assert.equal(proposedTime(now, "invalid", now), null);
});
