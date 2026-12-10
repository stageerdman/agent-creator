# The best portable file for one agent (P6 research + spec v1)

**Answer in short:** no existing standard carries a *whole* agent (persona + face + RAG knowledge + skills), so don't wait for one and don't invent everything either. Ship **one zip file, `<name>.agent`**, whose inside reuses the standards that already won: **Agent Skills** (`SKILL.md`, AAIF / Anthropic, read by Claude, Codex, Gemini CLI, Copilot, Cursor…) for skills, plain **Markdown** for the instructions, **PNG/JPEG** for the face, and **JSON** for the one small manifest. Knowledge travels as **text chunks (the truth)** plus an **optional embedding cache** (raw float32, tagged with its model). Any app can read it with a zip library and a JSON parser — nothing else.

Owner: Elon (research). Next: whoever builds P6 export/import implements §5 exactly.

---

## 1. First principles: what *is* an agent, physically?

Strip the app away and one agent is five things. Each has one natural, universal file type:

| Part | What it really is | Universal form | Today in this app |
|---|---|---|---|
| Instructions (persona) | text | Markdown | `system-prompt.md` |
| Face | pixels (+ our seed to redraw the firefly icon) | PNG / JPEG | `look.seed` in `agent.json`, `agent.photo` |
| Knowledge (RAG) | source text, cut into chunks | Markdown + JSON Lines | `knowledge.md`, `knowledge/index.json` |
| Embeddings | a **cache** derived from chunks by one specific model | raw float32 + model tag | vectors inside `index.json` (as JSON numbers, all-MiniLM-L6-v2, 384 dims) |
| Skills | folders of instructions | Agent Skills `SKILL.md` | `skills/<id>/SKILL.md` (no frontmatter yet) |
| Name & metadata | a few fields | JSON | `agent.json` `draft.name`, dates |

The key truth: **embeddings are not portable data, they are a model-specific cache.** A vector from all-MiniLM-L6-v2 means nothing to an app using OpenAI or Voyage embeddings. So the chunk *text* must be the source of truth; vectors ride along only to save the receiving app a re-embed when it uses the same model.

## 2. What already exists (researched Dec 2026)

| Standard | Who / status | Carries | Missing for us | Verdict |
|---|---|---|---|---|
| **Agent Skills** (`SKILL.md`) | Anthropic → open standard Dec 2025, 25+ tools | one skill: YAML frontmatter + Markdown + `scripts/ references/ assets/` | persona, face, knowledge | **Use for skills, as is** |
| **Agent Plugins 1.0** (`plugin.json` + `skills/` + `mcp.json`) | AAIF, Aug 2026 (Amazon, Cursor, Microsoft, OpenAI, Vercel, Google) | a bundle of skills + MCP servers; directory only, no archive format | persona, face, knowledge; manifest schema is closed (only `extensions`) | **Stay compatible**, don't build on it (see §3) |
| **AGENTS.md** | OpenAI → AAIF / Linux Foundation | repo guidance for *coding* agents | it's a project-notes file, not a persona | Don't use (wrong meaning) |
| **Letta Agent File `.af`** | Letta, Apr 2025, "emerging" | system prompt, memory blocks, tools, LLM settings, message history | no RAG passages, no files, no face; one runtime's schema | Learn from, don't adopt |
| **GitAgent / OpenGAP** (`agent.yaml` + `SOUL.md`) | small project, spec v0.1 | identity + skills + tools in a git repo | knowledge, face; tiny adoption | Too early |
| **Character Card V3 / CharX** (`.charx` = zip of `card.json` + `assets/`) | roleplay community (SillyTavern etc.) | persona, avatar, keyword "lorebook" | real RAG/embeddings, skills | **Copy its container idea** (zip + JSON + assets) |
| **A2A Agent Card** | Google → LF | how to *call* a running remote agent (name, skills, iconUrl, endpoint) | not a definition of the agent's insides | Borrow field names only |
| **Oracle Open Agent Spec** | Oracle, YAML/JSON | LLM config, tools, flow graphs | knowledge, face; heavy | Overkill |
| **Parquet / Lance** for vectors | data-lake formats | columnar vectors | need a big library to read | Overkill for ≤ tens of thousands of chunks |

**Conclusion:** the world agreed on *skills* (`SKILL.md`) and on *containers* (zip). Nobody standardised "a person-agent with a face and a library". That gap is ours to fill — thinly.

## 3. Requirements made less dumb

1. **"Accepted worldwide" → be readable by anything, not blessed by a committee.** Adoption comes from zero-dependency reading: zip + JSON + Markdown + PNG works in every language and every OS (double-click unzips). We reuse `SKILL.md` so coding agents already understand the skills part.
2. **"Include the embeddings?" → yes, but optional and never trusted blindly.** Text chunks are required; vectors are a cache with `model` + `dims`. Importer uses them only if it runs the same model and the count matches, else re-embeds.
3. **"Build on Agent Plugins?" → no, stay compatible instead.** Its `plugin.json` is a closed schema for skills + MCP; persona, face and knowledge would all be squeezed into `extensions`. Our skills folder already *is* the Agent Plugins `skills/` layout, so a writer may add a 4-line `plugin.json` later if a user wants the skills installable in Claude Code / Codex. Not in v1.
4. **"Icon/photo" → always a picture file.** Our firefly icon is drawn from a seed; other apps can't run that code. Ship `face.png` always (photo, or the icon rendered once), and keep `seed` in the manifest so our own apps redraw the live icon.

## 4. Deleted on purpose (add back only when a real case needs it)

- **Chat history, talks, Sketcher chat, `sessionId`, `handEdited`, build state** — app state, private, not "the agent".
- **The user's file paths and original files (PDFs, audio)** — private and huge; the agent only ever uses the text copies, which travel as knowledge.
- **A second manifest (`plugin.json`, `card.json`)**, **signatures, per-file hashes** (zip already has CRC32), **an `mimetype` first entry** (EPUB trick), **model/temperature settings** (instructions are model-agnostic), **MCP servers/tools** (the app has none yet), **Parquet/Lance/npy/safetensors** (raw float32 + 3 fields in JSON is enough).

## 5. The spec: Agent File v1

### 5.1 Container
- A standard **ZIP** (deflate; stored is fine). Extension **`.agent`**; importers also accept `.zip`. MIME `application/zip`.
- UTF-8 everywhere, `/` separators, no absolute paths, no `..`, no symlinks (importers must refuse these — zip-slip).
- Files may sit at the root or inside **one** top folder (what Finder's "Compress" makes); readers look for `agent.json` in either.

### 5.2 Layout
```
tony-robbins.agent  (zip)
├── agent.json                 required — the manifest
├── instructions.md            required — the persona / system prompt
├── face.png                   optional — the picture any app shows (PNG or .jpg)
├── knowledge/                 optional — the RAG library
│   ├── knowledge.md           human-readable merged sources (what you'd read)
│   ├── chunks.jsonl           required if knowledge/ exists — the truth for retrieval
│   └── vectors.f32            optional — embedding cache, little-endian float32
└── skills/                    optional — Agent Skills standard, untouched
    └── closing-the-deal/
        ├── SKILL.md           frontmatter: name (= folder name), description
        └── references/ …
```

### 5.3 `agent.json`
```json
{
  "agentFile": "1.0",
  "id": "8f3c0b2e-4d1a-4c55-9a77-1e0c2b9d6f10",
  "name": "Tony Robbins",
  "description": "Coach voice distilled from his books and seminars.",
  "version": "3",
  "createdAt": "2026-11-27T08:05:25.046Z",
  "updatedAt": "2026-12-10T10:00:00.000Z",
  "author": "",
  "license": "",
  "language": "en",
  "instructions": "instructions.md",
  "face": { "file": "face.png", "kind": "photo" },
  "knowledge": {
    "text": "knowledge/knowledge.md",
    "chunks": "knowledge/chunks.jsonl",
    "count": 1840,
    "embedding": {
      "file": "knowledge/vectors.f32",
      "model": "sentence-transformers/all-MiniLM-L6-v2",
      "dims": 384,
      "dtype": "float32-le",
      "normalized": true
    }
  },
  "skills": ["skills/closing-the-deal"],
  "extensions": {
    "agent-creator": { "seed": "p7:637d1c179e7c", "traits": {}, "bornAt": "2026-11-27T08:06:00.000Z" }
  }
}
```

| Field | Req. | Rule |
|---|---|---|
| `agentFile` | yes | spec version `"MAJOR.MINOR"`. Reader refuses a higher MAJOR; accepts any MINOR. |
| `id` | yes | UUID, made once at first export and kept, so a re-import can say "you already have this agent — replace or keep both?" |
| `name` | yes | display name, 1–100 chars, any language |
| `instructions` | yes | path to the Markdown persona |
| `description`, `version`, `createdAt`, `updatedAt`, `author`, `license`, `language` | no | plain strings; dates ISO 8601; `language` BCP 47 |
| `face` | no | `file` (PNG/JPEG, square, ≥ 256 px, ≤ 1024 px) and `kind`: `"photo"` or `"icon"` |
| `knowledge` | no | see 5.4 |
| `skills` | no | list of skill folders; each must pass `skills-ref validate` |
| `extensions` | no | app-owned data, keyed by app name; readers ignore keys they don't know |

Unknown top-level fields: readers ignore them (forward compatible). Writers put their own data only under `extensions`.

### 5.4 Knowledge
- `chunks.jsonl`: one JSON object per line, in order: `{"id":"c0001","text":"…","source":"Unlimited Power.pdf","title":"Chapter 3"}`. `id` and `text` required; `source` is a **file name only, never a path**.
- `vectors.f32`: exactly `count × dims` float32 values, little-endian, no header; row *i* belongs to chunk line *i*. File size must equal `count × dims × 4` bytes.
- `normalized`: whether vectors are unit length (the exporter measures it on the first vector rather than assuming; not yet checked for fastembed's MiniLM output).
- Reader rule: use the vectors **only if** it runs the same `model`, `dims` matches and the size check passes; otherwise ignore them and re-embed `chunks.jsonl`. Never fail an import because of vectors.
- Size: 1,840 chunks × 384 dims ≈ 2.8 MB of vectors (today's JSON numbers are ~3× that).

### 5.5 Import rules (any app)
1. Unzip in memory; refuse zip-slip paths, symlinks, files over a sane cap (e.g. 2 GB total).
2. Read `agent.json`; check `agentFile` major, `name`, `instructions`.
3. Missing optional parts are fine: no face → draw a default; no knowledge → agent without RAG; a broken skill → skip it and say so.
4. Skills' scripts are **never run on import**; they are just files until the user uses the skill.

## 6. How this app maps onto it (for the P6 builder)

| Export writes | From |
|---|---|
| `name`, `createdAt`, `updatedAt` | `agent.json` `draft.name`, dates |
| `instructions.md` | `system-prompt.md` |
| `face.png` | the photo, else the still icon rendered once by the page (canvas → PNG, 512 px) |
| `extensions.agent-creator` | `look` (`seed`, `traits`, `bornAt`) so our apps redraw the live firefly face |
| `knowledge/knowledge.md` | `knowledge.md` |
| `chunks.jsonl` + `vectors.f32` | `knowledge/index.json` chunks (text, file name) and vectors; model `sentence-transformers/all-MiniLM-L6-v2`, 384 |
| `skills/<slug>/SKILL.md` | `skills/<id>/SKILL.md`, folder renamed to a lowercase-hyphen slug of the skill name, frontmatter `name` + `description` added |

Never exported: `files` (paths), `chat`, `talks`, `sessionId`, `handEdited`, `build`, source originals.

Import creates a new local agent (new 12-hex local id), keeps the file's UUID in its record, writes the same files back, and re-embeds only when §5.4 says so. Tests worth having: round-trip (export → import → same name, instructions, chunks, skills, seed), a zip-slip archive is refused, a vectors file of the wrong size is ignored and re-embedded.

## 7. Why this will travel

- Any language reads it with stdlib-level tools (zip, JSON, Markdown); no vector library needed.
- The skills part is already the industry standard, so coding agents understand it today.
- It degrades gracefully: an app that only wants a name + prompt reads two files and is done.
- Versioned with a major/minor rule and an `extensions` box, so it can grow without breaking old readers.

## Sources
- Agent Skills specification — https://agentskills.io/specification
- Agent Plugins 1.0 — https://agent-plugins.org/specification · https://agent-plugins.org/plugin-authors/manifest · https://aaif.io/blog/from-skills-and-tools-to-portable-agent-plugins
- Agentic AI Foundation (AGENTS.md, MCP) — https://www.linuxfoundation.org/press/linux-foundation-announces-the-formation-of-the-agentic-ai-foundation
- Letta Agent File (.af) — https://github.com/letta-ai/agent-file
- GitAgent / OpenGAP — https://github.com/open-gitagent/gitagent
- CharX / Character Card V3 — https://motioneffector.github.io/cards/manual/concept-file-formats.html
- A2A Agent Card — https://docs.cloud.google.com/gemini/data-agents/reference/rest/Shared.Types/AgentCard
- Oracle Open Agent Spec — https://github.com/oracle/agent-spec
- Lance vs Parquet — https://github.com/lance-format/lance
- This repo: `src/creator/agentStore.mjs`, `src/creator/look.mjs`, `src/creator/knowledge/embedder.mjs`, `src/creator/knowledge/vectorIndex.mjs`
