import { rank } from './severity.js';

/**
 * Clinical states shown over the body as a cascade unfolds. The labels are
 * deliberately conservative and deterministic: this is a demonstration of
 * the modelled cascade, not a probabilistic prognosis.
 */
export const OUTCOME_DEFINITIONS = {
  stable: {
    label: 'STABLE',
    detail: '',
    tone: 'healthy',
    level: 0,
  },
  compensating: {
    label: 'COMPENSATING',
    detail: 'The body is compensating for the missing organ.',
    tone: 'warning',
    level: 1,
  },
  critical: {
    label: 'CRITICAL',
    detail: 'One or more vital systems are failing.',
    tone: 'critical',
    level: 2,
  },
  unconscious: {
    label: 'UNCONSCIOUS',
    detail: 'Consciousness is lost.',
    tone: 'critical',
    level: 3,
  },
  arrest: {
    label: 'CARDIAC ARREST',
    detail: 'Cardiac rhythm is failing; circulation is at risk.',
    tone: 'fatal',
    level: 4,
  },
  dead: {
    label: 'DEAD',
    detail: 'No circulation or effective ventilation.',
    tone: 'fatal',
    level: 5,
  },
};

const VITAL_SYSTEMS = [
  'perfusion',
  'ventilation',
  'oxygenation',
  'cardiac-rhythm',
  'consciousness',
];

const value = (systems, id) => systems?.[id] ?? 'none';

/**
 * Classifies the current revealed frame. `dead` and `arrest` take priority so
 * the overlay advances only as the cascade actually reaches those states.
 */
export function classifyOutcome({ systems = {}, offCount = 0 } = {}) {
  if (offCount === 0) {
    return { ...OUTCOME_DEFINITIONS.stable, id: 'stable' };
  }

  const perfusion = value(systems, 'perfusion');
  const ventilation = value(systems, 'ventilation');
  const rhythm = value(systems, 'cardiac-rhythm');
  const consciousness = value(systems, 'consciousness');

  if (
    rhythm === 'failed' ||
    (perfusion === 'failed' && ventilation === 'failed') ||
    (perfusion === 'failed' && consciousness === 'failed')
  ) {
    return { ...OUTCOME_DEFINITIONS.dead, id: 'dead' };
  }

  if (rank(rhythm) >= rank('critical') || perfusion === 'failed') {
    return { ...OUTCOME_DEFINITIONS.arrest, id: 'arrest' };
  }

  if (rank(consciousness) >= rank('severe')) {
    return { ...OUTCOME_DEFINITIONS.unconscious, id: 'unconscious' };
  }

  const criticalVital = VITAL_SYSTEMS.some((id) => rank(value(systems, id)) >= rank('critical'));
  const failedSystems = Object.values(systems).filter((state) => state === 'failed').length;
  if (criticalVital || failedSystems >= 2) {
    return { ...OUTCOME_DEFINITIONS.critical, id: 'critical' };
  }

  const severeSystem = Object.values(systems).some((state) => rank(state) >= rank('severe'));
  const moderateSystems = Object.values(systems).filter(
    (state) => rank(state) >= rank('moderate'),
  ).length;
  if (severeSystem || moderateSystems >= 2) {
    return { ...OUTCOME_DEFINITIONS.compensating, id: 'compensating' };
  }

  return { ...OUTCOME_DEFINITIONS.compensating, id: 'compensating' };
}
