// One task at a time, in the order they came. The transcriber takes the
// whole GPU, so the app shares one lane across all agents and workflows.
// `busyWith()` names who holds it, so a waiting run can say who it's behind.

export function createLane() {
  let tail = Promise.resolve();
  let holder = null;

  return {
    // `task()` runs once every earlier task has settled. → its result.
    run(label, task) {
      const turn = tail.then(async () => {
        holder = label;
        try {
          return await task();
        } finally {
          holder = null;
        }
      });
      tail = turn.catch(() => {});
      return turn;
    },
    busyWith: () => holder,
  };
}

// The app's one lane.
export const transcribeLane = createLane();
