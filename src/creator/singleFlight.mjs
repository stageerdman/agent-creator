// One running job per key. A second call while the first runs joins it:
// it gets the last progress at once, every progress after, and the same
// result or error. Once the job ends the key is free again.

export function createSingleFlight() {
  const running = new Map();

  function start(key, work) {
    const job = { listeners: new Set(), last: undefined };
    const onProgress = (step) => {
      job.last = step;
      for (const listener of job.listeners) listener(step);
    };
    job.promise = Promise.resolve()
      .then(() => work(onProgress))
      .finally(() => running.delete(key));
    running.set(key, job);
    return job;
  }

  return {
    // work(onProgress) → promise. Returns that promise, shared by joiners.
    run(key, work, { onProgress } = {}) {
      const job = running.get(key) ?? start(key, work);
      if (onProgress) {
        if (job.last !== undefined) onProgress(job.last);
        job.listeners.add(onProgress);
      }
      return job.promise.finally(() => job.listeners.delete(onProgress));
    },
  };
}
