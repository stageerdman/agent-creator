import { test } from "node:test";
import assert from "node:assert/strict";
import { createSingleFlight } from "./singleFlight.mjs";

// A job that reports a step, then waits until the test lets it finish.
function heldJob() {
  let finish;
  const gate = new Promise((resolve) => (finish = resolve));
  let runs = 0;
  const work = async (onProgress) => {
    runs++;
    onProgress({ done: 0, total: 1 });
    const value = await gate;
    onProgress({ done: 1, total: 1 });
    return value;
  };
  return { work, finish: (value) => finish(value), runs: () => runs };
}

test("run: a second call joins the running job, gets its last progress and the same result", async () => {
  const flight = createSingleFlight();
  const job = heldJob();
  const first = [];
  const second = [];

  const a = flight.run("x", job.work, { onProgress: (step) => first.push(step) });
  await Promise.resolve();
  await Promise.resolve();
  const b = flight.run("x", job.work, { onProgress: (step) => second.push(step) });
  job.finish("report");

  assert.deepEqual(await Promise.all([a, b]), ["report", "report"]);
  assert.equal(job.runs(), 1);
  assert.deepEqual(first, [{ done: 0, total: 1 }, { done: 1, total: 1 }]);
  assert.deepEqual(second, [{ done: 0, total: 1 }, { done: 1, total: 1 }]);
});

test("run: keys don't share; a finished or failed job frees its key", async () => {
  const flight = createSingleFlight();
  let runs = 0;
  const failing = async () => { runs++; throw new Error("boom"); };

  await assert.rejects(flight.run("x", failing), /boom/);
  await assert.rejects(flight.run("x", failing), /boom/);
  assert.equal(runs, 2);

  const other = heldJob();
  const y = flight.run("y", other.work);
  const z = flight.run("z", async () => "z");
  other.finish("y");
  assert.deepEqual(await Promise.all([y, z]), ["y", "z"]);
});
