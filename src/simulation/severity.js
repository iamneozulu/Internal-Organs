export const SEVERITIES = ['none', 'mild', 'moderate', 'severe', 'critical', 'failed'];

export const SEVERITY_RANK = Object.fromEntries(
  SEVERITIES.map((severity, index) => [severity, index]),
);

export const rank = (severity) => SEVERITY_RANK[severity] ?? 0;

export const levelName = (level) => SEVERITIES[Math.max(0, Math.min(5, level))];

export const maxSeverity = (a = 'none', b = 'none') => (rank(b) > rank(a) ? b : a);

export const atLeast = (severity, threshold) => rank(severity) >= rank(threshold);
