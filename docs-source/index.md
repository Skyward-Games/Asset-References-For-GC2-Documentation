# Asset References for Game Creator 2

Centralized asset lookup and streaming workflows for smarter Game Creator 2 projects.

[[hero-media:hero]]

## Why Asset References?

Dragging the same project asset into every Game Creator instruction works at first, but it becomes fragile when assets move, variants grow, or teams need a shared naming language. Asset References lets designers register assets once, give them readable Reference IDs, and then choose those IDs from type-safe Game Creator selectors.

The normal workflow stays plug-and-play: use Direct references for serialized project assets, switch selected entries to Streamed when Addressables-backed loading is needed, and keep the same selectors, variables, events, and runtime APIs around both modes.

## Main Features

| Feature | What it gives your project |
| --- | --- |
| Central repository | A single Game Creator Settings panel for registered assets, IDs, metadata, and validation. |
| Direct and Streamed modes | Synchronous direct references by default, Addressables-backed streaming when memory control matters. |
| Typed selectors | Game Creator property fields only show compatible registered assets. |
| Metadata and tags | Organize references by display name, category, tags, notes, enabled state, and type hints. |
| Runtime API | Resolve assets from C# with `AssetReferences.Get<T>`, `TryGet<T>`, async loading, preload, and release. |
| GC2 integration | Properties, Conditions, Events, Instructions, and local/global Asset Reference variables. |
| Validation tools | Validate IDs, missing assets, duplicates, scene object references, streamed metadata, and serialized usages. |

## Quick Workflow

1. Open `Game Creator Settings > Asset References`.
2. Select a project asset and click `Add Asset Reference` in the Inspector.
3. Confirm the generated Reference ID, category, tags, and notes.
4. In a Game Creator property field, choose `Asset References/Asset Reference`.
5. Pick the registered reference from the typed selector.
6. Run `Validate` before shipping or after large content changes.

## Documentation Sections

<div class="card-grid">
<a class="doc-card" href="getting-started.html"><strong>Getting Started</strong><span>Create the first direct reference and select it from a GC2 field.</span></a>
<a class="doc-card" href="database-manager.html"><strong>Database Manager</strong><span>Understand the repository, filters, metadata, snippets, and actions.</span></a>
<a class="doc-card" href="register-and-select.html"><strong>Register & Select</strong><span>Use Inspector buttons, context menus, bulk generation, dropdowns, Manual ID, and variables.</span></a>
<a class="doc-card" href="streaming-addressables.html"><strong>Streaming & Addressables</strong><span>Configure Streamed entries, sync metadata, preload, and release.</span></a>
<a class="doc-card" href="game-creator-integration.html"><strong>Game Creator Integration</strong><span>Use Properties, Conditions, Events, Instructions, and Name Variables.</span></a>
<a class="doc-card" href="runtime-api.html"><strong>Runtime API</strong><span>Resolve, preload, release, and observe references from custom C#.</span></a>
<a class="doc-card" href="validation-and-usage.html"><strong>Validation & Usage</strong><span>Check repository health and inspect serialized usages.</span></a>
<a class="doc-card" href="examples.html"><strong>Examples</strong><span>Copy direct, streamed, variable, scene, and visual-scripting patterns.</span></a>
<a class="doc-card" href="best-practices.html"><strong>Best Practices</strong><span>Use stable IDs, clean metadata, and sensible load modes.</span></a>
<a class="doc-card" href="troubleshooting.html"><strong>Troubleshooting</strong><span>Fix common selector, validation, build, and Addressables issues.</span></a>
</div>

## Simple Example

Register an AudioClip as `audio-hit-impact`. In the standard Game Creator `Play Sound Effect` instruction, open the Audio Clip selector, choose `Asset References/Asset Reference`, and select `audio-hit-impact`. If the file later moves in the Project window, the instruction still points at the same registered ID.
