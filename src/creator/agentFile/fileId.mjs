// The agent file's `id` (spec §5.3): a UUID that stays the same across
// exports, so an import can tell "the same agent again". An imported agent
// keeps the one it came with; any other agent gets one worked out from its
// own id, so exporting never has to write anything.

import { createHash } from "node:crypto";

const NAMESPACE = "agent-creator:";

// sha1 → the UUID shape (version 5 bits, RFC 4122 variant).
function uuidFrom(text) {
  const hex = createHash("sha1").update(text).digest("hex").slice(0, 32).split("");
  hex[12] = "5";
  hex[16] = ((parseInt(hex[16], 16) & 0x3) | 0x8).toString(16);
  const h = hex.join("");
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
}

export const fileIdOf = (record) => record.fileId ?? uuidFrom(NAMESPACE + record.id);
