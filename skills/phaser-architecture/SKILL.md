---
name: phaser-architecture
description: Coordinate architecture across more than one Phaser game and the tools they share - who owns a contract, shared UI and dialogs, playbots, asset contracts, and the cost of testing and publishing. Use when working in a project that depends on phaser and a decision reaches past one game, even when the user names only the result - sharing UI, dialogs, a simulation, a test bot or a build step between games, deciding which game or tool should own something, or cutting repeated test and publish cost across games. Not for organising one game's scenes, simulation and UI (engine-phaser), choosing an engine (agent-engine:engine-selection), ordinary Phaser implementation or cloud architecture.
---

# Phaser architecture coordination

Keep architecture guidance encapsulated in agent-engine. The games own their rules,
content and native bindings; the asset and testing tools own their reusable capabilities.
This skill supplies coordination guidance. Default to pure data handoffs (`PNG`, atlas,
`ui-phaser.json`, standard JSON schemas); adopt an independently versioned package only
when shared runtime code is genuinely needed.

Read only the reference needed for the decision.

| You are about to | Read |
| --- | --- |
| Choose contract owners, align sessions, share themed dialogs or add a bespoke panel | [Owners and extensions](references/owners-and-extensions.md) |
| Bind shared UI data contracts (`ui-phaser.json`), native ports, contexts or mount lifecycle | [Shared UI API and native ownership](references/shared-ui-api.md) |
| Adopt playbot JSON contracts or bind game-owned actions, observations, transports and starting states | [Playbot evidence](references/playbot-evidence.md) |
| Reduce browser/build duplication, select checks or separate publication from deep acceptance | [Resources and validation](references/resources-and-validation.md) |
| Set or verify a frame budget across games, or cost a content increase against it | [Profiling method](../phaser-verification/references/profiling-method.md) |
| Set a texture-memory budget for the weakest device, or cost a content increase (more kinds, bigger levels) against memory held and objects submitted as well as frame time | [Cost of content](../phaser-verification/references/content-cost.md), [texture memory](../engine-phaser/references/texture-memory.md) |

## Establish the actual boundary

- [documented] The donor patterns are a model-driven UI, a headless sim with a playbot, and a native backend with ephemeral-harness controls. They are examples to inspect at a current source identity, not proof that every consumer shares a pure sim or the same APIs.
- [general] Read the project's current architecture, owner inventory and adoption decisions first; use wiki-master for this owner's canonical wiki when available. Keep project design, roadmap and measured results there. These portable references describe responsibilities without duplicating private rollout records.
- [general] Separate existing, proposed and proven consumer adoption. A shared contract is existing only when its versioned data schema or independently versioned package and applicable checks are present. A donor implementation does not establish a shared interface.

## Make one bounded adoption decision

1. [general] Map each concern to one contract owner and its consumers. Name the authoritative rules/session seam, storage/clock/RNG/input/audio owners and the changed boundary; inspect global-state assumptions before promising independent sim instances.
2. [general] Default to pure standard data handoffs (`PNG` + atlas + `ui-phaser.json`, standard JSON schemas) so games consume data without vendoring plugin directories or pinning plugin semver. Adopt an independently versioned package only when shared runtime code is genuinely needed. Preserve native bindings and game extensions, and state what remains local.
3. [general] Cost a content increase against every budget it spends, not only frame time: texture memory held on the weakest target and objects submitted per frame have their own counters, and tripling the kinds of thing in a game changes the first even when the frame time holds ([cost of content](../phaser-verification/references/content-cost.md)).
4. [general] Choose checks from changed inputs: producer invariants once, meaningful consumer render/input/loading seams, and explicit wider coverage for unknown/shared impact. Preserve actual transport, starting-state origin, fallback and backend evidence.
5. [general] Keep immutable build/resource identity separate from mutable scenarios and publication identity. Retain failure/cleanup controls and required publication gates when moving a job; a fast observer is not deep acceptance.
6. [general] Return the ownership map, proposed pilot, existing-versus-planned status, checks/stop condition and remaining acceptance limits. When presenting alternatives, explain time, risk, complexity, best practice and maintainability for each. Reuse passing checks with unchanged relevant inputs rather than repeating them for a handoff.

## Scope and routing

- [documented] Native implementation stays with [engine-phaser](../engine-phaser/SKILL.md); engine choice stays with agent-engine:engine-selection. This capability adds no widget engine, replacement game engine, cloud service or cross-game mutable registry.
- [general] Extract a separate game-architecture plugin only when references, recurring cross-tool coordination or release cadence outgrow this folder. Shared runtime code belongs in independently versioned packages when genuinely needed; this guidance adds no runtime code to Engine.
