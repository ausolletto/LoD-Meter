import crypto from 'node:crypto';

export const canonical = value => JSON.stringify(value, (_, x) => x && typeof x === 'object' && !Array.isArray(x)
  ? Object.fromEntries(Object.keys(x).sort().map(k => [k, x[k]])) : x);
export const fingerprint = value => crypto.createHash('sha256').update(canonical(value)).digest('hex');

// A meter/journal represents one recording. Historical records without session
// fields retain their old meaning; strict new collectors cannot mix them in.
export function validateIdentity(event, scope) {
  if (event.sessionId !== undefined && (typeof event.sessionId !== 'string' || !event.sessionId.trim())) throw Error('Invalid session identity');
  if (event.captureSequence !== undefined && (!event.sessionId || !event.id || !Number.isSafeInteger(event.captureSequence) || event.captureSequence < 1)) throw Error('Invalid capture sequence');
  if (scope.sessionId && event.sessionId && scope.sessionId !== event.sessionId) throw Error('Capture session changed; start a new recording');
  if (scope.strict && (event.sessionId !== scope.sessionId || event.captureSequence === undefined)) throw Error('New recording requires session and sequence on every event');
  if (event.captureSequence !== undefined && !scope.strict && scope.legacyEvents) throw Error('Cannot mix legacy and sequenced capture records');
  if (event.captureSequence !== undefined) {
    const old = scope.sequences.get(event.captureSequence);
    if (old !== undefined) {
      if (old !== fingerprint(event)) throw Error('Conflicting capture sequence');
      return false;
    }
    if(scope.eventIds.has(event.id))throw Error('New sequence reused an event ID');
    if (event.captureSequence !== scope.lastSequence + 1) throw Error('Missing or reordered capture sequence');
  }
  return true;
}

export function newIdentity() { return {sessionId:null, strict:false, lastSequence:0, legacyEvents:0, sequences:new Map(),eventIds:new Set()}; }
export function rememberIdentity(event, scope) {
  if (event.sessionId) scope.sessionId = event.sessionId;
  if (event.captureSequence !== undefined) {
    scope.strict = true;
    scope.lastSequence = Math.max(scope.lastSequence,event.captureSequence);
    scope.sequences.set(event.captureSequence, fingerprint(event));
    scope.eventIds.add(event.id);
  } else scope.legacyEvents++;
}

// Batch preflight copies only newly encountered identities, not the full log.
export function previewIdentity(scope) {
  const added = new Map(),ids=new Set();
  return {...scope, sequences:{get:k=>added.has(k)?added.get(k):scope.sequences.get(k),set:(k,v)=>added.set(k,v)},eventIds:{has:k=>ids.has(k)||scope.eventIds.has(k),add:k=>ids.add(k)}};
}
