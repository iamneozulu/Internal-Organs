/**
 * Clinical (real-world) time behind the compressed presentation.
 *
 * Cascade events are authored with a human-readable `real` string such as
 * "~5–10 min" or "hours–days". This module turns those strings into a
 * representative number of seconds and builds a piecewise-linear clock so the
 * HUD can show how much *clinical* time has passed while playback runs.
 *
 * Pure: no DOM, no three.js, no imports.
 */

export const SECOND = 1;
export const MINUTE = 60;
export const HOUR = 60 * MINUTE;
export const DAY = 24 * HOUR;
export const WEEK = 7 * DAY;
export const MONTH = 30 * DAY;
export const YEAR = 365 * DAY;

/**
 * Representative clinical duration for every `real` string used by the
 * cascade graph. Ranges resolve to a value inside the range (usually the
 * midpoint or the lower bound) so the clock advances smoothly.
 */
export const CLINICAL_SECONDS = {
  now: 0,
  immediate: 2 * SECOND,
  seconds: 10 * SECOND,
  'seconds–minutes': MINUTE,
  '~6–10 s': 8 * SECOND,
  '~10 s': 10 * SECOND,
  '~30–60 s': 45 * SECOND,
  '~1 min': MINUTE,
  '~1–2 min': 90 * SECOND,
  '~2–3 min': 150 * SECOND,
  '~2–4 min': 3 * MINUTE,
  '~2–5 min': 3.5 * MINUTE,
  '~3–5 min': 4 * MINUTE,
  '~5–10 min': 7.5 * MINUTE,
  '~15–30 min': 22.5 * MINUTE,
  '~1–3 h': 2 * HOUR,
  minutes: 5 * MINUTE,
  'minutes–hours': 30 * MINUTE,
  hours: 4 * HOUR,
  'hours–days': 12 * HOUR,
  days: 2 * DAY,
  'days–weeks': 10 * DAY,
  months: MONTH,
  lifetime: YEAR,
};

const FALLBACKS = [
  [/year|lifetime/, YEAR],
  [/month/, MONTH],
  [/week/, WEEK],
  [/day/, DAY],
  [/hour/, 4 * HOUR],
  [/minute/, 5 * MINUTE],
  [/second/, 10 * SECOND],
];

/** Best-effort lookup so new copy never silently freezes the clock at zero. */
export function clinicalSeconds(real) {
  const key = String(real ?? '').trim();
  if (key in CLINICAL_SECONDS) return CLINICAL_SECONDS[key];
  for (const [pattern, seconds] of FALLBACKS) {
    if (pattern.test(key)) return seconds;
  }
  return 0;
}

/**
 * Builds a presentation-time → clinical-time curve from the presented events.
 * Clinical time is clamped monotonic: a later event can never show an earlier
 * clinical clock, even when its copy is less precise.
 */
export function buildClock(events = []) {
  const points = [{ t: 0, seconds: 0 }];

  for (const event of events) {
    const t = Number(event.t);
    if (!Number.isFinite(t) || t < 0) continue;
    const seconds = Math.max(points[points.length - 1].seconds, clinicalSeconds(event.real));
    const last = points[points.length - 1];
    if (t === last.t) {
      last.seconds = seconds;
      continue;
    }
    points.push({ t, seconds });
  }

  const durationSeconds = points[points.length - 1].seconds;

  function at(time) {
    const t = Number(time);
    if (!Number.isFinite(t) || t <= 0) return 0;
    if (t >= points[points.length - 1].t) return durationSeconds;

    for (let i = 1; i < points.length; i += 1) {
      const next = points[i];
      if (t > next.t) continue;
      const previous = points[i - 1];
      const span = Math.max(1e-6, next.t - previous.t);
      const f = Math.min(1, Math.max(0, (t - previous.t) / span));
      return previous.seconds + (next.seconds - previous.seconds) * f;
    }
    return durationSeconds;
  }

  return { points, at, durationSeconds };
}

const plural = (value, unit) => `${value} ${unit}${value === 1 ? '' : 's'}`;

/** Human-readable clinical clock: "45 seconds elapsed", "2 hours elapsed". */
export function formatElapsed(seconds) {
  const value = Math.max(0, Number(seconds) || 0);
  if (value < 45) return `${plural(Math.round(value), 'second')} elapsed`;
  if (value < 90) return '1 minute elapsed';
  if (value < HOUR) return `${plural(Math.round(value / MINUTE), 'minute')} elapsed`;
  if (value < 90 * MINUTE) return '1 hour elapsed';
  if (value < DAY) return `${plural(Math.round(value / HOUR), 'hour')} elapsed`;
  if (value < 2 * DAY) return '1 day elapsed';
  if (value < YEAR) return `${plural(Math.round(value / DAY), 'day')} elapsed`;
  if (value < 2 * YEAR) return '1 year elapsed';
  return `${plural(Math.round(value / YEAR), 'year')} elapsed`;
}
