// Positions are centres in SI units. The guide removes transverse and rotational DOFs.
const EPS = 1e-12;
const copyBodies = pair => pair.map(b => ({ ...b }));
function drift(pair, seconds) {
  for (const b of pair) b.x += b.v * seconds;
}
export function observe(pair) {
  const p = pair.map(b => b.mass * b.v);
  const k = pair.map((b, i) => p[i] * b.v / 2);
  return { p, k, momentum: p[0] + p[1], energy: k[0] + k[1] };
}

// For two frictionless bodies on an open track there is just one candidate pair.
// Split even the first/last tick at the time of impact, inclusive of the right endpoint.
export function advance(pair, start, dt, restitution = 1) {
  const [a, b] = pair;
  const n = Math.sign(b.x - a.x);
  const gap = (b.x - a.x) * n - (a.length + b.length) / 2;
  if (gap < -EPS) throw new RangeError('初始几何重叠');
  const relative = (b.v - a.v) * n;
  const toi = relative < -EPS ? Math.max(0, gap) / -relative : Infinity;
  if (toi > dt + EPS) {
    drift(pair, dt);
    return null;
  }
  const offset = Math.min(toi, dt);
  drift(pair, offset);
  const incoming = copyBodies(pair);
  // Central hit: contact lever arms are parallel to n. No torque.
  const impulse = -(1 + restitution) * relative / (1 / a.mass + 1 / b.mass);
  a.v -= n * impulse / a.mass;
  b.v += n * impulse / b.mass;
  const event = {
    ids: [a.id, b.id], time: start + offset, offset, remaining: dt - offset,
    x: a.x + n * a.length / 2, n, impulse, incoming, outgoing: copyBodies(pair)
  };
  // Nonnegative separating velocity precludes a second impulse, even at offset=0.
  drift(pair, event.remaining);
  return event;
}

export function validate(control, raw) {
  const m = Number(raw);
  if (String(raw).trim() === '' || !Number.isFinite(m)) return '请填写右车质量';
  if (m < control.min || m > control.max) return '质量须在 1 至 6 kg 内';
  if (!Number.isInteger((m - control.min) / control.step)) return '请按 0.25 kg 递增';
  return '';
}

export function experiment(config, mass, id, changes) {
  const error = validate(config.control, mass);
  if (error) throw new RangeError(error);
  const initial = structuredClone(config);
  initial.bodies.find(b => b.id === config.control.target).mass = mass;
  const pair = copyBodies(initial.bodies);
  const { dt, steps } = initial.clock;
  const frames = [], events = [];
  const base = observe(pair);
  for (let step = 0; step <= steps; step++) {
    if (step) {
      const hit = advance(pair, (step - 1) * dt, dt, config.restitution);
      if (hit) events.push({ step, ...hit });
    }
    const value = observe(pair);
    frames.push({
      step, time: step * dt, bodies: copyBodies(pair), ...value,
      dP: value.momentum - base.momentum, dK: value.energy - base.energy,
      eventCount: events.length
    });
  }
  const sample = frames[config.probe.sampleStep];
  const probe = sample.bodies.find(b => b.id === config.probe.body)[config.probe.field];
  return { id, initial, changes: structuredClone(changes), probe, frames, events };
}

// Absolute integer cursor with fractional seconds held between refreshes.
export class Clock {
  constructor(config) {
    this.config = config;
    this.rate = config.rate;
    this.seek(0);
  }
  seek(step) {
    this.playing = false;
    this.step = Math.max(0, Math.min(this.config.steps, Math.round(step)));
    this.debt = 0;
  }
  play(now) {
    if (this.step === this.config.steps) this.seek(0);
    this.last = now;
    this.playing = true;
  }
  tick(now) {
    if (!this.playing) return;
    this.debt += Math.max(0, now - this.last) / 1000 * this.rate;
    this.last = now;
    const due = Math.floor((this.debt + EPS) / this.config.dt);
    this.debt -= due * this.config.dt;
    this.step += due;
    if (this.step >= this.config.steps) this.seek(this.config.steps);
  }
}
