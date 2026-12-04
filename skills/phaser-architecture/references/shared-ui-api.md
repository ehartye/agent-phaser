# Shared Phaser UI: exports and native ownership

## Availability and owners

- [general] Default to pure standard data handoffs (`PNG` + atlas + `ui-phaser.json`, plus font/skin exports) owned by the asset pipeline and consumed natively by each game, without vendoring plugin directories or pinning plugin semver. Reach for an independently versioned package only when shared runtime code is genuinely needed across multiple games.

| Boundary | Owner and handoff | Consumer responsibility |
| --- | --- | --- |
| Font/skin art and UI data | Asset pipeline (`PNG` + atlas + `ui-phaser.json`) | Consume versioned data contracts; immutable art and historical receipts |
| Optional shared UI runtime | Independently versioned package (when genuinely needed) | Depend via package manager; supply content/contexts/ports/actions |
| Playbot evidence contracts | Standard JSON schemas (`playbot-config@1`, `playbot-result@1`) | Directors/adapters/input/outcomes; optional versioned helper package |
| Architecture/adoption | Agent-engine / `phaser-architecture` | Native engine/project owners |
| Rules/session/content/composition | Each game | One action owner/lifecycle |

## Data-first handoff and decoupled packages

- [general] By default, cross the tool-to-game boundary with pure data files: exported `PNG` sheets, atlas JSON and `ui-phaser.json` theme/layout/font descriptors. Each game loads and renders those standard artifacts with its own native Phaser code, avoiding multi-file vendored copies and plugin-version locks.
- [general] When multiple games genuinely need shared layout, theme or interaction runtime code, publish and consume it as an independently versioned package managed through the game's normal package manager and lockfile rather than copying plugin directories or hand-maintaining vendor manifest closures.
- [general] Keep art/data asset identity separate from runtime package versions. Updating shared UI code neither regenerates exported art nor relabels historical receipts; producers verify package releases and consumers verify loading, rendering and delivery in their own game.

## Actual APIs and native ports

- [documented] `defineTheme` prepares fonts/skins/roles/geometry. Constructors: `panel`, `text`, `button`, `field`, containers, `extension`. Families: `confirmationFamily`, `menuFamily`, `formFamily`, `listFamily`, `readingFamily`, `noticeFamily`, `hudFamily`. Games own values/actions/content/timing.
- [documented] `layoutUi(tree, {theme, revision, context, additionalContexts, extensions})` prepares geometry; `createUiInteraction({id, plan}, policy)` owns portable interaction. `createPhaserUi({scene, theme, ports, limits})`: `mount`/`registerExtension`/`dispose`. Mounts: `update`/`handle`/bounded `inspect`/`dispose`. Bind Phaser 4.2.1 structural types.
- [documented] Ports: `resolveAsset`, `attachContext`, optional `extensionFacade`/`readSourceRGBA`. Textures are immutable/borrowed. Attachments declare borrowed/owned parents; owned ones provide `release`. `OwnershipScope.own`/`onDispose` track only owned resources. Readback is bounded source RGBA, not widget raster.
## Independent contexts and semantic geometry

- [documented] Snapshot: `{revision, tree, context, additionalContexts?}`. Input `Context`: `{id, revision, localToPhysical: {scale, x, y}, sourcePixelPhysicalSize, viewport}`. Resolved `PixelResolution` instead uses `localToPhysical.origin`/`physicalPixelsPerSourcePixel`. Node `contextId`/`labelContextId`/`skinContextId` select independent semantic/text/skin contexts.
- [general] Bind `attachContext`; distinguish source/local/physical spaces. Scale 3, footprint 2 permits local scale 2/3. Reject rotation/shear/nonuniform transforms; fractional/negative geometry is valid.
- [general] Keep allocation/paint/hit/focus/clip distinct. `regions.hit`/`regions.focus` are continuous allocation-relative rectangles, including negative offsets. Quantize paint only; convert client/DPR coordinates once.
- [documented] Every native `handle` event with `point` requires `pointSpace: 'physical'` (backbuffer) or `pointSpace: {contextId, revision}` (local). Omission throws despite the permissive portable type.
- [general] Revise contexts on mapping/footprint changes: scroll, viewport, zoom, origin, density. Cancel holds before coherent context/camera/target publication; reject stale plans/events.

## One action owner and press retention

- [documented] `handle` returns `activate` with `actionId`/`modelRevision`/`activationId`, or controlled `change`/`focus`/`cancel`. Focus reveals/republishes without activation. Press/release share `inputId`; one-shots need fresh IDs. Queued input can bind scope/model/context revisions.
- [general] Validate live scope/revision and original bindings; invoke once through `handle`. Rules stay outside theme/extension data; edits use the same game model owner.
- [documented] `retainUnchangedPresses` defaults false: updates cancel holds. Opt-in requires identical complete control records/dependent context revisions, unchanged theme and visible ancestry. Activation reports current model revision; stale queued input rejects.
- [general] Opt in only with the original press-time action binding retained through equality-approved updates; matching IDs/labels is insufficient. Otherwise keep default cancellation. Always cancel on mapping changes, close, blur, pointer cancellation and shutdown.

## Extensions and lifecycle

- [documented] `registerExtension('app:chart', definition)` returns unregister. Version `1`: pure `measure`, optional bounded semantic `regions`, `mount(model, allocation, scope)`. Allocate natively in `mount` through `scope.native` and its resource owner.
- [general] Namespace extensions; bound allocation/clip/regions and facade authority. Register owned objects/listeners/timers before further allocation. Never own borrowed assets/parents for destruction.
- [general] Hosts own allocation/routing/cancellation/mounts; games own theme/content/action/save rules and extensions. Wider facade authority needs consumer checks.

## Stable chrome and content parents

- [general] Give paint owners stable sibling parents: chrome, then content/overlays. Context recreation may destroy/append owned Images without preserving foreign interleaving.
- [general] Siblings order independent mounts. Within mixed compositions, the host must preserve exact authored stock/portrait/card/text order through reconciliation/context recreation. Grouping all stock behind custom objects can change it; stable parents or object depth alone do not prove final paint order.
- [documented] `update` preparation/validation failure preserves the prior mount. After publication, reconciliation failure retires/drains it; later updates reject. Replace retired mounts. Retirement rethrows the original error, aggregating cleanup failures. Sibling mounts and game-owned parents/listeners are outside its cleanup scope.
- [general] If mount two fails, clean mount one and owned parents. After native failure, cancel composed input and clean all owned sibling mounts/parents/listeners. Attempt every cleanup; retain original and cleanup errors, never destroy borrowed resources. Shutdown unregisters extensions and disposes owned UI/containers/input. Witness preparation preservation, native retirement, composed cleanup and repeated disposal.
- [general] Check initial/resized sibling order, positive content/action pixels, clipping, focus and exact-once input. Counts can pass beneath opaque chrome; hide it as a causal control. Retain the regression.

## Verification boundary

- [general] Generic producer code, data schemas and fixtures contain no consumer names, paths, assets or special cases. Producer schema/package checks suffice to release; consumer acceptance is independent.
- [general] Producer invariants stay central; consumers verify data loading (`PNG`, atlas, `ui-phaser.json`), paint/input, modal/text bridge, contexts, extension/cleanup and real transaction/refusal. Retire only mapped duplicates.
- [general] When adopting an independently versioned UI package, rely on the package's own unit, type and standalone WebGL/Canvas fixture suites for preparation preservation, reconciliation retirement and cleanup invariants rather than duplicating generic producer probes in every game. SwiftShader establishes neither hardware performance nor consumer mixed composition.
