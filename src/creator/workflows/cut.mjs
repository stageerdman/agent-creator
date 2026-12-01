// Which file a stopped run was cut off in, for "starts over" (F8 note 13).
// Shared by the one-workflow run and the whole Build.

export const isAbort = (error) => error?.name === "AbortError" || error?.kind === "cancelled";

// `follow(fileEvent)` on every file event; `cutOff()` → { path, name, elapsedSec } | null.
export function createCutTracker(clock = Date.now) {
  let active = null;
  return {
    follow(data) {
      if (data.step === "transcribing" && active?.path !== data.path) active = { path: data.path, name: data.name, startedAt: clock() };
      if (data.step !== "transcribing" && active?.path === data.path) active = null;
    },
    cutOff: () => active && { path: active.path, name: active.name, elapsedSec: Math.round((clock() - active.startedAt) / 1000) },
  };
}
