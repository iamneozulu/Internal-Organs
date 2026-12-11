import { rank } from '../simulation/severity.js';

export const STATUS_LABELS = {
  none: 'Nominal',
  mild: 'Strained',
  moderate: 'Impaired',
  severe: 'Severe',
  critical: 'Critical',
  failed: 'Failed',
  off: 'Offline',
};

export function statusLabel(status, off = false) {
  return STATUS_LABELS[off ? 'off' : status] ?? 'Nominal';
}

export function dotState(status, off = false) {
  if (off) return 'off';
  if (!status || status === 'none') return 'healthy';
  return status;
}

/** Top-bar summary derived from the revealed system severities. */
export function overallStatus(systems = {}, offCount = 0) {
  if (offCount === 0) return { label: 'All systems nominal', state: 'healthy' };

  let maxRank = 0;
  let failing = 0;
  for (const severity of Object.values(systems)) {
    const value = rank(severity);
    maxRank = Math.max(maxRank, value);
    if (value >= 3) failing += 1;
  }

  if (maxRank >= 4) {
    return {
      label: `Critical cascade · ${failing || 1} system${failing === 1 ? '' : 's'} failing`,
      state: maxRank >= 5 ? 'failed' : 'critical',
    };
  }
  if (maxRank === 3) {
    return { label: `Cascade · ${failing} system${failing === 1 ? '' : 's'} failing`, state: 'severe' };
  }
  if (maxRank === 2) return { label: 'Body compensating', state: 'moderate' };
  if (maxRank === 1) return { label: 'Early strain', state: 'mild' };
  return { label: 'Stable cascade', state: 'mild' };
}
