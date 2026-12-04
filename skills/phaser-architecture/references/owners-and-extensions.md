# Contract owners, themed families and local extensions

## Keep ownership explicit

- [documented] Agent-engine supplies skills over native engines, not runtime code. The [shared UI API](shared-ui-api.md) maps data-first handoffs, independently versioned package boundaries and native ports. Producer contracts and consumer adoption are independently verified.

| Concern | Contract owner | Consumer responsibility |
| --- | --- | --- |
| Pixel/font/skin data (`PNG` + atlas + `ui-phaser.json`) | Asset pipeline / `agent-sprites` | Native caches, display objects, clipping, input and downstream transforms |
| Delivered audio assets and audio-sprite JSON | Audio pipeline / `agent-beeps` | Cues, loading, gesture/mute/resume, effects and delivery seams |
| Playbot JSON schemas (`playbot-config@1`, `playbot-result@1`) | Playbot contract / `agent-tests` | Adapters, policies, domain facts and production-action bindings |
| Architectural coordination and adoption | Agent-engine / `phaser-architecture` | Apply the contract through the native engine |
| Rules, actions, saves/session state and content | Each game | One authoritative implementation and observable commands/results |

- [general] Default to data-first handoffs: standard JSON contracts (`agent-tests/playbot-config@1`, `agent-tests/playbot-result@1`, `ui-phaser.json`) and exported assets (`PNG`, atlas, audio). See [Playbot evidence](playbot-evidence.md) and [shared UI API](shared-ui-api.md). Reach for an independently versioned package only when shared runtime code is genuinely needed; shared code excludes game-name switches and Engine adds no widget runtime.
- [general] Donor patterns (pure UI layouts, sim/content/game splits with playbots, native hardware admission) require authenticating historical revisions before attributing behavior; inspect current source before extracting. Session wrappers do not imply independently instantiated sims.

## Define the session boundary before sharing

- [general] Commands enter an authoritative session/rules owner; observable state/events leave it. Views, UI and bots dispatch actions rather than mutate rules state. Storage, clock, gameplay RNG, bot RNG, input, audio and lifecycle belong to named owners rather than rendering callbacks or shared globals.
- [general] Preserve authoritative state during migration. A headless sim target does not make global-state facades pure or independently instantiable. Separate bot/gameplay randomness; retain relevant RNG state in continuation evidence.
- [general] Declare save compatibility per project. Pre-release games may break historical formats when authorized; retain current write/read/recovery correctness. Do not require old-version migration fixtures solely because another donor retained them.

## Share family behavior; theme the pixels

- [documented] Shared UI families (confirmation, menu, form, list, reading, notice and HUD; see [shared UI API](shared-ui-api.md)) define behavior/content structure independently of modal/bottom-sheet/drawer placement. Themes supply bitmap fonts, edges, icons, palette roles and focus/selection art via standard data exports; game models supply content, values, actions and enabled state.
- [general] Preserve cancellation, focus and action semantics across themes. Accessible/native input controls project the same semantic model as visible bitmap UI. Avoid a separate DOM decision model or theme data that changes controller behavior.
- [general] Keep font metrics, measurement, placement and tiled-skin calculations aligned with the exported data contract (`ui-phaser.json` and font metadata). Do not vendor ad-hoc helper copies out of plugin directories; either consume the exported data directly in game code or depend on an independently versioned package. Pure calculations do not establish native adoption, and fitting/ellipsis remains an authored consumer policy.
- [general] Before adopting one metrics owner, define glyph advances vs painted bounds, wrapping, fallback and overflow. Match existing newline/tab/empty, trailing-advance, line-height/spacing and terminal-space policies explicitly rather than adding another local copy. Missing legacy ink/cell metadata stays unknown; keep current native adapters until migration is proven. Track runtime package versions separately from art manifests; helper updates do not regenerate font PNGs.
- [general] Preserve whole physical pixels per authored source pixel and verify the actual framebuffer. Keep source, component-local and physical spaces distinct. At local-to-physical scale 3 with source-pixel footprint 2, a source-to-local ratio of 2/3 is valid. Density/context selection belongs to the game, independent of theme, actions and family behavior.

## Bind resolution contexts through native owners

- [general] Honor the context descriptor contract: namespaced identity/revision, uniform axis-aligned local-to-physical scale/origin, integer physical source-pixel footprint. Input `Context` and resolved `PixelResolution` differ; see [actual API](shared-ui-api.md). Revise whenever mapping/footprint changes (pane scroll, viewport, zoom, origin, density); `Display.revision` alone is insufficient. Plans carry local/physical geometry and context identity; reject stale identity/revision. Rotation/shear/nonuniform transforms require separate design, not approximation.
- [general] Continuous forward/inverse projection preserves fractional and negative origins. Apply explicit physical-grid quantization to paint only. Keep paint, hit, focus and clip bounds distinct; a smaller painted control retains its full semantic target. Themes do not select density or actions. Do not snap pointer/focus geometry or let painted bounds replace hit targets.
- [general] Games own cameras/density, CSS/DPR and safe-area conversion once, pointer routing through the proper context, and disposal on unmount/partial failure. Cancel held input before publishing any changed mapping/source-pixel footprint with its context revision, including scroll and density transitions. Coherent resize publication uses the same barrier. Reuse compatible native pane/camera owners rather than a camera or texture per widget. Agent-engine adds guidance, not a universal UI package or native widget runtime.
- [general] A low-density informational card with `actions: []`, whose native hit checks use the main UI camera, establishes only an informational seam when its source is authenticated. Historical descriptions do not prove current adoption or interactive controls at another density.
- [general] The producer native fixture covers mixed-density informational regions and interactive controls; consumer adoption retains one actual interactive control with a small painted face/full target on native WebGL and Canvas. Verify pointer and keyboard activation, visible focus, input/pixel clipping, cancellation, scroll/density/resize transitions with stale-context rejection and repeated disposal through existing consumer owners. Preserve pinned Phaser 4.2.1 Canvas `roundPixels=false` controls. Pure helper checks prove neither native adoption nor performance improvement.

## Give unusual screens a local extension

- [documented] Released `registerExtension` admits namespaced IDs per host. Pure measurement reports minimum/preferred geometry and overflow; native mounts receive bounded allocation and a resource-owning narrow facade. See [shared UI API](shared-ui-api.md).
- [general] A custom body made from common parts inherits the shell's header, action bar, scrolling, clipping and focus. A custom native visual mounts within an allocated region, declares hit targets/semantics and disposes objects/listeners/timers on unmount and partial failure. Both use ordinary game actions.
- [general] The shared boundary owns allocated bounds, focus entry/restoration, hit routing, cancellation and lifecycle. The game owns the ship diagram or other one-off's actions and meaningful states. Bypassing the host's input/focus/renderer assumptions widens consumer validation; it should not silently fork the core.
- [general] Stable chrome/content/overlay siblings order independent mounts; mixed compositions separately preserve stock/portrait/card/text interleaving. Check final pixels after reconciliation/context changes, beyond geometry/render eligibility. Preserve preparation recovery, native retirement and composed cleanup. Keep press cancellation unless `retainUnchangedPresses` original-binding/equality obligations hold; see [shared UI API](shared-ui-api.md).
- [general] Verify two themes and representative extensions centrally in the producer; adopt independently through each consumer contract. Geometry changes require affected families/viewports; palette or edge-art changes with unchanged metrics need theme validation and a representative rendered sample. Preserve local novelty rather than extracting every screen at once.
