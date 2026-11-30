// A rough token count for a call the CLI gave no usage for. ~4 characters
// per token is the usual rule of thumb for English text; good enough for a
// "≈" in the Consumption tab, never for billing.
const CHARS_PER_TOKEN = 4;

export function estimateTokens(text = "") {
  return Math.ceil(String(text).length / CHARS_PER_TOKEN);
}
