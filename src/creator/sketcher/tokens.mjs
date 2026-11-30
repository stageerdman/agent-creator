// A rough token count for prompt budgets: about four characters a token for
// English text. Good enough to keep the Sketcher's context small; never used
// for billing.
export const estimateTokens = (text = "") => Math.ceil(text.length / 4);
