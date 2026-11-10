// Proposed HR02 research integration only. Not imported by production.
// Native prepared/stage amounts are inputs; this is never independent team DPS.
const f = Math.fround;
export const BUILD_HASH = '0eacaceb353604831872e4a45f41d16438303bc4599469abbb6cddd2c814e069';

export function clampPositiveDamage(x) {
  if (!Number.isFinite(x)) throw new TypeError('Finite native float required');
  x = f(x);
  return x > 0 ? Math.max(1, x) : x;
}

// Models only the bounded resolver tail AFTER ModifyIncomingDamage.
// eligible must be an observed branch decision, never guessed from a ratio,
// owner label, missing field, or config description. Percent points must be the
// actual resolved native parameter, not an assumed fallback or raw config unit.
export function predictResolverTail(input) {
  const missing = [];
  if (input?.buildHash !== BUILD_HASH) missing.push('matching buildHash');
  if (!Number.isFinite(input?.afterVulnerability)) missing.push('afterVulnerability');
  for (const key of ['deathGaze', 'frozen']) {
    const branch = input?.[key];
    if (typeof branch?.eligible !== 'boolean') missing.push(`${key}.eligible`);
    if (branch?.eligible && !Number.isFinite(branch.percentPoints)) missing.push(`${key}.percentPoints`);
  }
  if (missing.length) return {status:'incomplete', missing, prediction:null};
  let amount = f(input.afterVulnerability);
  const apply = (value, points) => f(value * f(1 + f(f(points) / 100)));
  if (amount > 0 && input.deathGaze.eligible && input.deathGaze.percentPoints > 0)
    amount = apply(amount, input.deathGaze.percentPoints);
  amount = clampPositiveDamage(amount);
  if (amount > 0 && input.frozen.eligible && input.frozen.percentPoints > 0)
    amount = apply(amount, input.frozen.percentPoints);
  return {status:'computed-from-native-stage-inputs', prediction:amount,
    scope:'resolver tail only; excludes PreparedHit prefix, flying stage and post-resolver stages',
    independentDps:false};
}

// Compare against immediate native HP-write operands. Whole hit entry HP is
// unsuitable here because nested same-target operations can intervene.
export function auditHpWrite({before, requested, after}) {
  if (![before,requested,after].every(Number.isFinite))
    return {status:'incomplete', missing:['finite before/requested/after'], prediction:null};
  const expectedAfter = Math.max(0, f(f(before) - f(requested)));
  return {status:expectedAfter === after ? 'matched-native-hp-write' : 'mismatched-native-hp-write',
    expectedAfter, actualAfter:after, delta:Math.max(0,before)-Math.max(0,after), independentDps:false};
}

export function classifyArchivedPair(pair) {
  return {pairId:pair.pairId, sourceLocators:pair.sourceLocators,
    recorded:{source:pair.source,element:pair.element,ownerId:pair.ownerId},
    prepared:{element:pair.preparedElement,ownerId:pair.preparedEvent.ownerId,damage:pair.preparedEvent.damage},
    nearestHookedCallerScope:pair.callerScope, immediateCallerReturnRva:pair.immediateCallerReturnRva,
    legacyDiagnostic:pair.prediction, terminalStageStatus:'incomplete',
    missing:['native hit ID','actual terminal request','branch inputs','immediate HP-write operands'],
    optimizerEligible:false, independentDps:false};
}
