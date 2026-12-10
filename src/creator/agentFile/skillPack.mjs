// The agent's skills ⇄ standard Agent Skills folders (spec §5.2): each skill
// is `skills/<slug>/SKILL.md` with `name` (= the folder) and `description`
// frontmatter over the same Markdown body the app keeps. Import reads only
// SKILL.md; any other file in a skill folder (scripts) is never run or kept.

const MAX_SLUG = 64;
const FRONTMATTER = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?/;
const MAX_DESCRIPTION = 1024;
// The skill's name as the user wrote it; `name` must be the folder's slug.
const DISPLAY_NAME = "display-name";

// "Closing the Deal!" → "closing-the-deal" (lowercase letters, digits,
// hyphens); `fallback` when nothing of the name is left.
export function slugOf(name, fallback = "skill") {
  const slug = name.normalize("NFKD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
  return slug.slice(0, MAX_SLUG).replace(/-+$/, "") || fallback;
}

// Two skills of one slug get "-2", "-3": folders never clash.
function freeSlug(name, taken) {
  const base = slugOf(name);
  let slug = base;
  for (let n = 2; taken.has(slug); n++) slug = `${base}-${n}`;
  taken.add(slug);
  return slug;
}

// → { meta: { key: value }, body } (meta {} when there is no frontmatter).
// One level of nesting is read as "parent.key" (the standard's `metadata` map).
export function splitFrontmatter(text) {
  const match = FRONTMATTER.exec(text);
  if (!match) return { meta: {}, body: text };
  const meta = {};
  let parent = null;
  for (const line of match[1].split(/\r?\n/)) {
    const pair = /^(\s*)([A-Za-z][\w-]*):\s*(.*)$/.exec(line);
    if (!pair) continue;
    const [, indent, key, value] = pair;
    if (!indent) parent = value.trim() ? null : key;
    const name = indent ? parent && `${parent}.${key}` : key;
    if (name) meta[name] = unquoted(value.trim());
  }
  return { meta, body: text.slice(match[0].length) };
}

function unquoted(value) {
  if (!value.startsWith('"')) return value.replace(/^'(.*)'$/, "$1");
  try {
    return JSON.parse(value);
  } catch {
    return value; // a hand-written YAML string JSON can't read: kept as written
  }
}

// The first plain line of the body, else the skill's name.
function descriptionOf(name, body) {
  const line = body.split("\n").map((one) => one.trim()).find((one) => one && !one.startsWith("#"));
  return (line || name).slice(0, MAX_DESCRIPTION);
}

const firstHeading = (body) => /^#\s+(.+)$/m.exec(body)?.[1].trim() ?? "";

// skills: [{ name, body }] → [{ folder, file: { name, bytes } }].
export function packSkills(skills) {
  const taken = new Set();
  return skills.map(({ name, body }) => {
    const slug = freeSlug(name, taken);
    const head = `---\nname: ${slug}\ndescription: ${JSON.stringify(descriptionOf(name, body))}\nmetadata:\n  ${DISPLAY_NAME}: ${JSON.stringify(name)}\n---\n`;
    return { folder: `skills/${slug}`, file: { name: `skills/${slug}/SKILL.md`, bytes: head + body } };
  });
}

// One SKILL.md → { name, body }: named by its display name, else its first
// heading, else its frontmatter name. Null when it says nothing.
export function unpackSkill(folder, text) {
  const { meta, body } = splitFrontmatter(text);
  const name = (meta[`metadata.${DISPLAY_NAME}`] || firstHeading(body) || meta.name || folder.split("/").pop()).trim();
  return body.trim() || meta.description ? { name, body: body.trim() ? body : `# ${name}\n\n${meta.description}\n` } : null;
}
