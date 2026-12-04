import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

const ROOT = resolve(process.env.AGENT_PHASER_ROOT ?? join(import.meta.dirname, '..'));
const read = (rel) => readFileSync(join(ROOT, rel), 'utf8');

test('dependency-patches.md and README.md prescribe repo-owned package-manager patches instead of plugin-path postinstall', () => {
  const doc = read('skills/engine-phaser/references/dependency-patches.md');
  const readme = read('README.md');
  const start = readme.indexOf('## Dependency corrections');
  assert.notEqual(start, -1, 'README.md has a Dependency corrections section');
  const nextHeading = readme.indexOf('\n## ', start + 1);
  const section = nextHeading === -1 ? readme.slice(start) : readme.slice(start, nextHeading);

  for (const [label, text] of [['dependency-patches.md', doc], ['README.md (Dependency corrections)', section]]) {
    assert.match(text, /\bpatch-package\b/, `${label} recommends patch-package`);
    assert.match(text, /\bpnpm patch\b/, `${label} recommends pnpm patch`);
    assert.match(text, /\.patch\b/, `${label} names committed .patch files`);
    assert.doesNotMatch(text, /invoke the entrypoint by absolute path|use an absolute entrypoint path/i, `${label} does not instruct absolute plugin-path invocation`);
    assert.doesNotMatch(text, /Run from the plugin checkout|Run from this checkout/i, `${label} does not instruct running from the plugin checkout in target installs`);
    assert.doesNotMatch(text, /<agent-phaser-root>/i, `${label} does not reference <agent-phaser-root>`);
    assert.match(text, /cd \/path\/to\/game(?:\s*&&\s*|\r?\n\s*)npx patch-package phaser/, `${label} switches to /path/to/game before npx patch-package phaser`);
  }
});

test('phaser-architecture docs prescribe data-first handoffs and decoupled packages instead of vendored plugin-semver pin directories', () => {
  const files = [
    'skills/phaser-architecture/SKILL.md',
    'skills/phaser-architecture/references/shared-ui-api.md',
    'skills/phaser-architecture/references/playbot-evidence.md',
    'skills/phaser-architecture/references/owners-and-extensions.md',
    'skills/phaser-architecture/references/resources-and-validation.md',
  ];

  const forbidden = [
    [/ui-runtime-export/, 'vendored 17-file Sprites pin export command'],
    [/16 payloads \+ manifest = 17 files|17-file export/i, '17-file Sprites vendored pin ceremony'],
    [/ui-software-manifest\.json/, 'vendored ui-software-manifest.json'],
    [/playbot-export/, 'vendored Playbot pin export command'],
    [/PLAYBOT_VERSION\.json/, 'vendored PLAYBOT_VERSION.json'],
    [/<isolated-pin>/, 'isolated vendored pin directory placeholder'],
    [/\b(?:agent-sprites|Sprites|agent-tests|Tests)\s+0\.\d+\.\d+/i, 'hardcoded sibling plugin semver pin'],
    [/Authenticate a playbot producer pin|Complete software pin and authentication|Authenticate the producer before binding/i, 'plugin pin authentication ceremony heading'],
  ];

  for (const rel of files) {
    const text = read(rel);
    for (const [re, desc] of forbidden) {
      assert.doesNotMatch(text, re, `${rel} must not contain ${desc}`);
    }
  }

  const sharedUi = read('skills/phaser-architecture/references/shared-ui-api.md');
  assert.match(sharedUi, /ui-phaser\.json/, 'shared-ui-api.md names ui-phaser.json data handoff');
  assert.match(sharedUi, /independently versioned package/i, 'shared-ui-api.md permits independently versioned packages for shared runtime code');

  const playbot = read('skills/phaser-architecture/references/playbot-evidence.md');
  assert.match(playbot, /agent-tests\/playbot-config@1/, 'playbot-evidence.md keeps standard config schema');
  assert.match(playbot, /agent-tests\/playbot-result@1/, 'playbot-evidence.md keeps standard result schema');
  assert.match(playbot, /independently versioned package/i, 'playbot-evidence.md permits independently versioned packages for optional shared helpers');

  const owners = read('skills/phaser-architecture/references/owners-and-extensions.md');
  assert.match(owners, /data(?:-first)? handoff|standard (?:data|JSON) contracts?/i, 'owners-and-extensions.md prescribes data-first handoffs');

  const resources = read('skills/phaser-architecture/references/resources-and-validation.md');
  assert.match(resources, /data contract|standard (?:data|JSON)|independently versioned package/i, 'resources-and-validation.md reflects data-first / decoupled packages');

  const archSkill = read('skills/phaser-architecture/SKILL.md');
  assert.doesNotMatch(archSkill, /unreleased candidates/i, 'phaser-architecture SKILL.md does not reference stale unreleased candidates language');
});

test('examples/web/ci/pages-audio.yml validates delivered audio directly without vendored beeps CI fetch or launcher checks', () => {
  const workflow = read('examples/web/ci/pages-audio.yml');
  assert.doesNotMatch(workflow, /beeps ci export/, 'pages-audio.yml does not reference beeps ci export');
  assert.doesNotMatch(workflow, /tools\/audio\/fetch\.mjs/, 'pages-audio.yml does not reference tools/audio/fetch.mjs');
  assert.doesNotMatch(workflow, /\$BEEPS_LAUNCHER\s+build\s+--check/, 'pages-audio.yml does not reference $BEEPS_LAUNCHER build --check');
  assert.match(workflow, /public\/audio/, 'pages-audio.yml validates delivered audio in public/audio');
  assert.match(workflow, /node-version:\s*24/, 'pages-audio.yml uses Node 24');
  assert.match(workflow, /release artifact|checksum|sha256/i, 'pages-audio.yml documents optional external fetch via standard release artifact verification');
});

test('audio-directors.md and examples/web/README.md describe pages-audio.yml as validating delivered audio instead of lock/store fetch', () => {
  const audioDirectors = read('skills/phaser-audio/references/audio-directors.md');
  assert.doesNotMatch(audioDirectors, /commit the lock|push to the store|fetch by hash|fetched by lock/i, 'audio-directors.md does not describe pages-audio.yml as lock/store/fetch-by-hash');
  assert.match(audioDirectors, /delivered audio/i, 'audio-directors.md describes validating delivered audio');
  assert.match(audioDirectors, /pages-audio\.yml/, 'audio-directors.md links to pages-audio.yml');

  const webReadme = read('examples/web/README.md');
  assert.doesNotMatch(webReadme, /fetched by lock|commit the lock|push to the store|fetch by hash/i, 'examples/web/README.md does not describe pages-audio.yml as fetching by lock');
  assert.match(webReadme, /ci\/pages-audio\.yml[^\r\n]*delivered audio/i, 'examples/web/README.md describes ci/pages-audio.yml as validating delivered audio');
});

test('phaser-pixel-ui references align with shared-ui-api.md data-first and independently versioned package guidance', () => {
  const files = [
    'skills/phaser-pixel-ui/references/pixel-perfect-text-and-panels.md',
    'skills/phaser-pixel-ui/references/pixel-perfect-footprint.md',
  ];
  for (const rel of files) {
    const text = read(rel);
    assert.doesNotMatch(text, /complete (?:versioned )?(?:software )?pin|pin\/availability guard|availability guard/i, `${rel} does not point to removed software-pin/availability-guard section`);
    assert.doesNotMatch(text, /pinned sprites runtime|copied runtime/i, `${rel} does not prescribe a vendored/copied sprites runtime`);
    assert.match(text, /ui-phaser\.json|data-first|independently versioned package/i, `${rel} aligns with shared-ui-api.md data-first / independently versioned package guidance`);
  }
});
