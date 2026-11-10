// Extra telemetry fields are retained. Known fields must have their documented types.
export function validateEvent(e) {
  if (!e || typeof e !== 'object' || Array.isArray(e)) throw Error('Invalid event');
  const text = (key, required = false) => {
    if (!required && (e[key] === undefined || e[key] === null)) return;
    if (typeof e[key] !== 'string' || !e[key].trim()) throw Error('Invalid ' + key);
  };
  text('id', true);
  if (!Number.isFinite(e.t) || e.t < 0) throw Error('Event needs nonnegative monotonic seconds');
  if (!['damage','buff_attribution','death','proc','recovery','reward','capability','loss'].includes(e.kind)) throw Error('Unknown event kind');
  for (const key of ['ownerId','source','element','buff','enemyLifeId']) text(key);
  for (const key of ['crit','creditConfirmed','activationConfirmed']) {
    if (e[key] !== undefined && typeof e[key] !== 'boolean') throw Error('Invalid ' + key);
  }
  if (['damage','buff_attribution','recovery','reward'].includes(e.kind) && (!Number.isFinite(e.amount) || e.amount < 0)) throw Error('Invalid amount');
  if (e.kind === 'damage' && e.actual !== true) throw Error('Damage must be actual HP loss, not requested damage');
  if (e.overkill !== undefined && (!Number.isFinite(e.overkill) || e.overkill < 0)) throw Error('Invalid overkill');
  if (e.kind === 'death') text('enemyLifeId', true);
  if (e.kind === 'recovery' && !['hp','mp'].includes(e.resource)) throw Error('Unknown recovery resource');
  if (e.kind === 'reward' && !['gold','diamonds','exp'].includes(e.resource)) throw Error('Unknown reward resource');
  if (e.kind === 'proc') {
    text('proc', true);
    if (!['attempt','activation'].includes(e.stage)) throw Error('Invalid proc stage');
  }
  if (e.kind === 'capability') {
    text('metric', true);
    if (typeof e.available !== 'boolean') throw Error('Invalid capability availability');
  }
  if (e.kind === 'loss' || e.count !== undefined) {
    if (!Number.isSafeInteger(e.count) || e.count <= 0) throw Error('Invalid count');
  }
}
