# Basic-attack projectile performance investigation

Date: 2026-11-10. Status: read-only investigation; no suppression toggle shipped.

## Findings

Basic-attack projectile objects carry combat state. HeroUnit creates normal projectiles, applies normal-projectile combat state and carry buffs, and installs OnProjectileHitDamageCallback. Projectile2D retains damage, critical state, target identity, reserved-damage tracking, hit sets, collision radius, scheduled-hit state and damage callbacks alongside sprites and effects. Summon projectiles also pass through CombatSummonSkillBridge projectile damage functions. These objects must remain active.

The newly inspected native TickCentral calls movement/curve evaluation, target-loss handling, TryHitAlongSegment, DoHit, arrival visuals and recycling. DoHitCore calls SimpleEnemy.TakeDamage, damage callbacks, buff transfer, hit VFX and recycling. TickScheduledHit also calls DoHit. The central driver is not a rendering-only service.

**Do not use ConfigureAsVisualOnlyProjectile to hide shots.** Its native instructions set suppressDamageAndHitEffects (offset 1169), zero damage (88), clear onHitDamageCallback (880) and other callbacks, and disable scheduled hits (1170). That method converts a projectile into a cosmetic object; it does not merely hide one. DoHitCore and TickScheduledHit inspect the suppression flag.

There is some separate visual infrastructure: elementSprite, bulletHead, trails, end/monster-hit effect keys, pooled effects, and InstancedSpriteSingle/LoopBridge GPU visual paths. PoolManager exposes ShouldSkipPureVisual, IsPureVisualPrefab and RecycleDisabledPureVisuals. These method names identify candidates, not proof that arbitrary pooled objects can be skipped. Instanced rendering means SpriteRenderer-only suppression is incomplete. SetReachEndChildHidden calls Renderer.set_enabled, but applies to arrival children, not a verified global projectile setting.

SettingsData contains effectDisplayPercent, showHitEffects, showStateEffects, showTreasureEffects, showSkillEffects, showHealthBar, showShadows, showDamageNumbers and enableScreenShake. No dedicated basic-projectile visibility field was found in this class. NormalAttackFiresProjectileVisual is a unit-type predicate with hardcoded IDs, not a user visibility switch. This is not proof that no other configuration exists.

## Observational timing

Sample: projectile-frame-sample-1794271010169.json, 12 seconds, 322 driver calls. Visuals and existing meter state unchanged. Build hashes are embedded in the sample. No game files, saves, settings or renderer state were modified.

| Measurement | Mean | Median | p95 | Maximum |
|---|---:|---:|---:|---:|
| Driver entry-to-entry interval | 37.204 ms | 29.679 ms | 88.525 ms | 163.866 ms |
| Central projectile driver inclusive duration | 14.855 ms | 7.735 ms | 55.147 ms | 128.981 ms |

Active projectile counts sampled every 60 driver calls: 74, 69, 79, 69, 67, 93. Mean interval corresponds to about 26.9 driver updates/second; this is not GPU present FPS. Driver inclusive time is about 40% of mean frame interval, but includes synchronous combat and instrumentation overhead. These observations show meaningful cost in projectile updating under this particular workload; they do not separate simulation, damage handling, visual submission, enemy AI, GPU rendering or meter overhead. Frida JS callbacks and timing calls add uncalibrated overhead. No GPU timings were obtained. No visual on/off speedup is claimed.

## Feasibility and verification gate

Renderer-only suppression is a plausible implementation route because the engine exposes Renderer.forceRenderingOff, but safety is **not verified for this game**. Before changing it, inspect all renderer/instanced bridge paths and visibility callbacks for gameplay/lifetime dependencies. Particle systems may drive collision, trigger or recycling behavior: do not stop them or disable their GameObjects based only on appearance. Do not change centralTickEnabled, scheduled hits, damage flags, prefab activation or pool recycling.

No combat-equivalence A/B test was performed. Free-running damage totals from different waves cannot prove equivalent combat. No optional toggle was added because the user's verification requirement has not been met. No existing files needed backup because none were modified; all artifacts here are new research files. Historical captures and the live collector remain unchanged.

## Remaining controlled experiment

1. Establish a repeatable encounter and unchanged lineup, stats, speed, target availability and encounter boundary. Record attack dispatches, hits, skills, summon/turret events, actual HP loss, kills and rewards. Account for RNG, overkill and in-flight projectiles at boundaries.
2. Use independent frame/present measurement to calibrate observer overhead. Alternate repeated baseline and treatment runs; retain raw samples and workload counts. Separate meter-off/on comparison from visual-on/off comparison. Record collector identity and hook set; never stop another recording silently.
3. Prototype rendering suppression only after dependency inspection. Default off; build/hash guard; game-main-thread renderer operations; restore each original renderer value on toggle-off and detach. Track pool reuse and new/destroyed renderers. Include instanced meshes, without disabling their combat-bearing parent objects.
4. Verify combat event counts/cadence and damage under controlled conditions before exposing a companion toggle. Exact equality requires deterministic inputs/RNG or matched event-level evidence; aggregate similarity alone is insufficient.
5. Compare frame distributions and CPU/GPU timings. If simulation remains dominant, report that hiding visuals cannot remove its cost. Report meter overhead separately.

## Reproduction and evidence

Existing extraction was reused. Only missing projectile/visual metadata and selected native functions were added; no full asset extraction was repeated.

- projectile-catalog.json and projectile-visual-catalog.json: discovered metadata, signatures and offsets.
- projectile-disassembly.json: newly selected native instruction evidence, 16 method entries; see RVA 0x5a46e0 and DoHitCore 0x5a53a0.
- inspect-projectile*.mjs and *discovery-agent.js: observational metadata/disassembly tools. They require the matching running game and Frida access.
- measure-projectile-frames.mjs / projectile-frame-agent.js: bounded 12-second driver probe; host validates original native-catalog build hashes before attaching. No visual-state writes or combat replacements. The observer installs temporary timing interceptors and detaches afterward.

Baseline before this investigation: npm test, 37 passing. Final checks are recorded in the task response.
