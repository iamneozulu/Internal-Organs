import { VITAL_EDGES } from './vital.js';
import { DIGESTIVE_EDGES } from './digestive.js';

export const SYSTEMS = [
  { id: 'oxygenation', name: 'Oxygenation' },
  { id: 'ventilation', name: 'Ventilation' },
  { id: 'perfusion', name: 'Perfusion' },
  { id: 'vasomotor', name: 'Vasomotor tone' },
  { id: 'consciousness', name: 'Consciousness' },
  { id: 'cardiac-rhythm', name: 'Cardiac rhythm' },
  { id: 'filtration', name: 'Filtration' },
  { id: 'electrolytes', name: 'Electrolytes' },
  { id: 'fluid-balance', name: 'Fluid balance' },
  { id: 'acid-base', name: 'Acid–base balance' },
  { id: 'toxins', name: 'Toxin clearance' },
  { id: 'detox', name: 'Detoxification' },
  { id: 'coagulation', name: 'Coagulation' },
  { id: 'glucose', name: 'Glucose' },
  { id: 'digestion', name: 'Digestion' },
  { id: 'absorption', name: 'Absorption' },
  { id: 'nutrition', name: 'Nutrition' },
  { id: 'immunity', name: 'Immunity' },
  { id: 'infection-risk', name: 'Infection risk' },
  { id: 'urine-storage', name: 'Urine storage' },
  { id: 'bile-flow', name: 'Bile flow' },
  { id: 'metabolism', name: 'Metabolism' },
  { id: 'temperature', name: 'Temperature' },
  { id: 'stress-response', name: 'Stress response' },
  { id: 'blood-filter', name: 'Blood filtering' },
  { id: 'aspiration-risk', name: 'Aspiration risk' },
];

export const SYSTEM_LABELS = Object.fromEntries(SYSTEMS.map((system) => [system.id, system.name]));
export const SYSTEM_IDS = SYSTEMS.map((system) => system.id);

export const EDGES = [...VITAL_EDGES, ...DIGESTIVE_EDGES];
