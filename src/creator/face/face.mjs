// The agent's face (Reports/character-photo-spec.md §7): one photo kept as
// `face.jpg` next to agent.json, on this Mac only, or a chosen firefly sitting.
// The record keeps `face: { v }`, the hash that busts the photo's cache (S4).
// A photo never touches `look.seed`, a seed never touches the photo (S2).

import { createHash } from "node:crypto";
import { BadInput, NotFound } from "../errors.mjs";
import { createLogger } from "../../log/logger.mjs";
import { checkedFace } from "./jpeg.mjs";

const log = createLogger("face");
export const FACE_FILE = "face.jpg";

const versionOf = (bytes) => createHash("sha1").update(bytes).digest("hex").slice(0, 8);

// What every agent read carries as `photo`: the URL, or null for fireflies.
export const photoUrl = (id, face) => (face?.v ? `/api/agents/${id}/${FACE_FILE}?v=${face.v}` : null);

// `reseedIcon` (agents.mjs) is the one way a seed is written.
export function createFace({ store, reseedIcon }) {
  return {
    // → { photo }. Bytes the server check refuses → BadInput, nothing kept.
    async setPhoto(id, bytes, { traceId } = {}) {
      const clean = checkedFace(bytes);
      await store.keepOriginal(id, FACE_FILE, clean);
      const face = { v: versionOf(clean) };
      await store.saveDraft(id, { face });
      log.info("setPhoto", "photo kept", { traceId, id, v: face.v, bytes: clean.length });
      return { photo: photoUrl(id, face) };
    },

    // → { photo: null }; the fireflies it had before come back.
    async removePhoto(id, { traceId } = {}) {
      await store.saveDraft(id, { face: null });
      await store.deleteText(id, FACE_FILE);
      log.info("removePhoto", "photo removed", { traceId, id });
      return { photo: null };
    },

    // The kept photo's path; NotFound when the agent has none.
    async photoFile(id) {
      const { face } = await store.loadAgent(id);
      if (!face?.v) throw new NotFound(`Agent "${id}" has no photo.`);
      return store.pathIn(id, FACE_FILE);
    },

    // A chosen sitting (1–200 chars, look.mjs MAX_SEED). → { seed }.
    // No seed would mean "draw a new one" there, so it is refused here.
    async chooseSeed(id, seed) {
      if (typeof seed !== "string") throw new BadInput("`seed` must be a short piece of text.");
      const { look } = await reseedIcon(id, { seed });
      return { seed: look.seed };
    },
  };
}
