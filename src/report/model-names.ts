const FULL_MODEL_DISPLAY_ALIASES: Record<string, string> = {
  "mag/doubao-seed-evolving": "doubao-seed-evolving-1107",
};

const MODEL_DISPLAY_ALIASES: Record<string, string> = {
  "doubao-seed-evolving": "doubao-seed-evolving-1105",
};

/**
 * Strip provider/gateway routing prefixes (e.g. `anthropic/`, `cliproxyapi/`, `mag/`)
 * and apply canonical public model release names for reports and charts.
 */
export function formatModelDisplayName(rawModel: string): string {
  const trimmed = rawModel.trim();
  const exact = FULL_MODEL_DISPLAY_ALIASES[trimmed.toLowerCase()];
  if (exact) return exact;
  const bare = trimmed.includes("/") ? trimmed.slice(trimmed.lastIndexOf("/") + 1) : trimmed;
  return MODEL_DISPLAY_ALIASES[bare.toLowerCase()] ?? bare;
}
