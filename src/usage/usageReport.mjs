// Pure: usage records → the report behind GET /api/usage (shape documented
// in updates/2026-11-30 TOKEN-USAGE/update v1.md). Days are local calendar
// days, since that is what "today" means to the person reading the tab.

import { SOURCES } from "./usageRecord.mjs";

// Days back from today's midnight; `all` has no start.
const RANGE_DAYS = { today: 0, "7d": 6, "30d": 29, all: null };
export const RANGES = Object.keys(RANGE_DAYS);

// `nameOf(agentId)` → the agent's current name, or null once it's deleted.
export function usageReport(records, { range = "all", now = new Date(), nameOf = () => null } = {}) {
  const since = rangeStart(range, now);
  const inRange = since ? records.filter((record) => new Date(record.at) >= since) : records;
  return {
    range,
    since: since ? since.toISOString() : null,
    total: sum(inRange),
    bySource: bySource(inRange),
    byAgent: byAgent(inRange, nameOf),
    byDay: byDay(inRange),
  };
}

function rangeStart(range, now) {
  if (!(range in RANGE_DAYS)) throw new RangeError(`Unknown usage range "${range}".`);
  const days = RANGE_DAYS[range];
  if (days === null) return null;
  const start = new Date(now);
  start.setHours(0, 0, 0, 0);
  start.setDate(start.getDate() - days);
  return start;
}

function sum(records) {
  const totals = { inputTokens: 0, outputTokens: 0, totalTokens: 0, calls: 0, estimatedCalls: 0 };
  for (const { inputTokens, outputTokens, estimated } of records) {
    totals.inputTokens += inputTokens;
    totals.outputTokens += outputTokens;
    totals.totalTokens += inputTokens + outputTokens;
    totals.calls += 1;
    if (estimated) totals.estimatedCalls += 1;
  }
  return totals;
}

// Every source key, always: zeros when unused.
function bySource(records) {
  return Object.fromEntries(SOURCES.map((source) => [source, sum(records.filter((record) => record.source === source))]));
}

function byAgent(records, nameOf) {
  return [...groupBy(records.filter((record) => record.agentId), (record) => record.agentId)]
    .map(([agentId, group]) => ({ agentId, name: nameOf(agentId), ...sum(group), bySource: bySource(group) }))
    .sort((a, b) => b.totalTokens - a.totalTokens);
}

function byDay(records) {
  return [...groupBy(records, (record) => localDay(new Date(record.at)))]
    .map(([day, group]) => ({ day, ...sum(group), bySource: bySource(group) }))
    .sort((a, b) => a.day.localeCompare(b.day));
}

function groupBy(items, keyOf) {
  const groups = new Map();
  for (const item of items) {
    const key = keyOf(item);
    groups.set(key, [...(groups.get(key) ?? []), item]);
  }
  return groups;
}

function localDay(date) {
  const pad = (n) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}
