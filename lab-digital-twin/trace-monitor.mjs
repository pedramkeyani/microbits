// Offline diagnostics. This module consumes records; it cannot issue commands.
const TYPES = new Set(['command', 'ack', 'observation', 'tick']);

export function inspectTrace(records, { timeoutMs = 1000, maxOffset = 2 } = {}) {
  if (!Array.isArray(records) || !Number.isFinite(timeoutMs) || timeoutMs <= 0 ||
      !Number.isFinite(maxOffset) || maxOffset < 0) throw new TypeError('Invalid trace or limits');
  let last = -1, pending = null, confirmed = 0;
  const ids = new Set(), alerts = [], timeline = [];
  const trip = (e, code) => {
    alerts.push({ at: e.at, id: pending?.id ?? e.id ?? null, code });
    timeline.push({ at: e.at, state: 'halt-recommended', code });
  };
  for (const e of records) {
    if (!e || !TYPES.has(e.type) || !Number.isFinite(e.at) || e.at < 0 || e.at < last ||
        (e.type !== 'tick' && (typeof e.id !== 'string' || !e.id))) {
      trip({at: last < 0 ? null : last}, 'invalid-record');
      break;
    }
    last = e.at;
    if (pending && e.at - pending.at >= timeoutMs) {
      trip(e, pending.ack ? 'feedback-timeout' : 'ack-timeout');
      break;
    }
    if (e.type === 'tick') continue;
    if (e.type === 'command') {
      if (pending || ids.has(e.id)) { trip(e, 'unexpected-command'); break; }
      ids.add(e.id);
      pending = { id: e.id, at: e.at, ack: false };
      timeline.push({ at:e.at, state:'awaiting-ack', id:e.id });
      continue;
    }
    if (!pending || e.id !== pending.id) { trip(e, 'unmatched-feedback'); break; }
    if (e.type === 'ack') {
      if (pending.ack) { trip(e, 'duplicate-ack'); break; }
      pending.ack = true;
      pending.ackAt = e.at;
      timeline.push({ at:e.at, state:'awaiting-observation', id:e.id });
      continue;
    }
    if (!pending.ack || !Number.isFinite(e.measuredAt) ||
        e.measuredAt < pending.ackAt || e.measuredAt > e.at) {
      trip(e, 'stale-or-unordered-observation'); break;
    }
    if (e.healthy !== true || !Number.isFinite(e.offset)) {
      trip(e, 'invalid-feedback'); break;
    }
    if (Math.abs(e.offset) > maxOffset) { trip(e, 'position-out-of-tolerance'); break; }
    confirmed++;
    timeline.push({ at:e.at, state:'confirmed', id:e.id });
    pending = null;
  }
  return {
    outcome: alerts.length ? 'halt-recommended' : pending || !confirmed ? 'unconfirmed' : 'confirmed',
    confirmed, alerts, timeline
  };
}
