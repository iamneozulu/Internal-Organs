const o = (organ, atLeast = 'failed') => ({ organ, atLeast });
const s = (system, atLeast = "severe") => ({ system, atLeast });
const eo = (organ, set = "failed") => ({ organ, set });
const es = (system, set = "severe") => ({ system, set });

/**
 * Vital-organ physiology. Every edge is a claim of the form:
 * "when <conditions> are true, <effect> follows `after` compressed seconds later".
 * `real` is the clinical timescale shown to the user.
 */
export const VITAL_EDGES = [
  // --- Heart failure: no output -------------------------------------------
  { id: 'heart-off-perfusion', when: [o('heart')], after: 0.4, effect: es('perfusion', 'failed'), message: 'No cardiac output — circulation stops.', real: 'immediate' },
  { id: 'perfusion-brain-critical', when: [s('perfusion', 'failed')], after: 1.2, effect: eo('brain', 'critical'), message: 'Cerebral perfusion falls below the consciousness threshold.', real: '~6–10 s' },
  { id: 'perfusion-kidneys-critical', when: [s('perfusion', 'failed')], after: 3, effect: eo('kidneys', 'critical'), message: 'Renal blood flow ceases; filtration halts.', real: 'minutes' },
  { id: 'perfusion-liver-severe', when: [s('perfusion', 'failed')], after: 4, effect: eo('liver', 'severe'), message: 'Hepatic ischaemia begins.', real: '~15–30 min' },
  { id: 'perfusion-gut-ischaemia', when: [s('perfusion', 'failed')], after: 6, effect: eo('small-intestine', 'severe'), message: 'Bowel ischaemia develops.', real: '~1–3 h' },
  { id: 'perfusion-acidosis', when: [s('perfusion', 'failed')], after: 5, effect: es('acid-base', 'severe'), message: 'Lactic acidosis accumulates.', real: 'minutes–hours' },
  { id: 'brain-critical-consciousness', when: [o('brain', 'critical')], after: 1, effect: es('consciousness', 'failed'), message: 'Consciousness is lost.', real: '~10 s' },
  { id: 'brain-critical-ventilation', when: [o('brain', 'critical')], after: 1.5, effect: es('ventilation', 'failed'), message: 'Respiratory drive is lost.', real: 'seconds' },
  { id: 'ventilation-lungs-critical', when: [s('ventilation', 'failed')], after: 1.5, effect: eo('lungs', 'critical'), message: 'Ventilation ceases despite structurally intact lungs.', real: '~1 min' },
  { id: 'ventilation-oxygenation-critical', when: [s('ventilation', 'failed')], after: 2.5, effect: es('oxygenation', 'critical'), message: 'No fresh oxygen reaches the blood.', real: '~1–2 min' },
  { id: 'oxygenation-heart-critical', when: [s('oxygenation', 'critical')], after: 2.5, effect: eo('heart', 'critical'), message: 'Myocardial hypoxia.', real: '~2–5 min' },
  { id: 'heart-critical-rhythm', when: [o('heart', 'critical')], after: 3, effect: es('cardiac-rhythm', 'failed'), message: 'Rhythm degenerates into asystole.', real: '~5–10 min' },
  { id: 'rhythm-failed-heart-failed', when: [s('cardiac-rhythm', 'failed')], after: 1.5, effect: eo('heart', 'failed'), message: 'Circulation has stopped.', real: '~5–10 min' },

  // --- Lung failure: hypoxaemia -------------------------------------------
  { id: 'lungs-oxygenation-severe', when: [o('lungs')], after: 3, effect: es('oxygenation', 'severe'), message: 'Alveolar gas exchange stops; arterial O₂ falls.', real: '~30–60 s' },
  { id: 'oxygenation-brain-severe', when: [s('oxygenation', 'severe')], after: 4, effect: eo('brain', 'severe'), message: 'Cerebral hypoxia.', real: '~1–2 min' },
  { id: 'brain-severe-consciousness', when: [o('brain', 'severe')], after: 2, effect: es('consciousness', 'severe'), message: 'Confusion gives way to loss of consciousness.', real: '~1–2 min' },
  { id: 'consciousness-severe-failed', when: [s('consciousness', 'severe')], after: 3, effect: es('consciousness', 'failed'), message: 'Unconscious.', real: '~2–3 min' },
  { id: 'oxygenation-heart-severe', when: [s('oxygenation', 'severe')], after: 5, effect: eo('heart', 'severe'), message: 'Myocardial oxygen supply falls.', real: '~3–5 min' },
  { id: 'heart-severe-rhythm-critical', when: [o('heart', 'severe')], after: 3, effect: es('cardiac-rhythm', 'critical'), message: 'Hypoxic arrhythmia.', real: '~5–10 min' },
  { id: 'rhythm-critical-heart-critical', when: [s('cardiac-rhythm', 'critical')], after: 2, effect: eo('heart', 'critical'), message: 'Cardiac arrest.', real: '~5–10 min' },
  { id: 'heart-critical-perfusion-critical', when: [o('heart', 'critical')], after: 1, effect: es('perfusion', 'critical'), message: 'Cardiac output collapses.', real: 'minutes' },
  { id: 'perfusion-critical-brain-critical', when: [s('perfusion', 'critical')], after: 1.5, effect: eo('brain', 'critical'), message: 'Cerebral perfusion fails.', real: 'seconds' },
  { id: 'lungs-acidosis', when: [o('lungs')], after: 6, effect: es('acid-base', 'moderate'), message: 'CO₂ retention causes respiratory acidosis.', real: 'minutes' },
  { id: 'lungs-oxygenation-critical', when: [o('lungs')], after: 8, effect: es('oxygenation', 'critical'), message: 'Severe hypoxaemia.', real: '~2–4 min' },
  { id: 'oxygenation-critical-brain', when: [s('oxygenation', 'critical')], after: 3, effect: eo('brain', 'critical'), message: 'Anoxic brain injury begins.', real: '~3–5 min' },
  { id: 'oxygenation-critical-consciousness', when: [s('oxygenation', 'critical')], after: 2, effect: es('consciousness', 'failed'), message: 'Anoxic unconsciousness.', real: '~2–4 min' },
  { id: 'oxygenation-kidney-stress', when: [s('oxygenation', 'severe')], after: 8, effect: eo('kidneys', 'mild'), message: 'Hypoxic renal stress.', real: 'minutes–hours' },
  { id: 'oxygenation-rhythm-critical', when: [s('oxygenation', 'critical')], after: 4, effect: es('cardiac-rhythm', 'critical'), message: 'Hypoxic arrhythmia.', real: '~5–10 min' },

  // --- Kidney failure: retention ------------------------------------------
  { id: 'kidneys-filtration', when: [o('kidneys')], after: 1, effect: es('filtration', 'failed'), message: 'Glomerular filtration stops.', real: 'immediate' },
  { id: 'filtration-toxins', when: [s('filtration', 'failed')], after: 4, effect: es('toxins', 'severe'), message: 'Urea and creatinine accumulate.', real: 'hours–days' },
  { id: 'toxins-brain-moderate', when: [s('toxins', 'severe')], after: 5, effect: eo('brain', 'moderate'), message: 'Uraemic encephalopathy.', real: 'hours–days' },
  { id: 'toxins-consciousness', when: [s('toxins', 'severe')], after: 4, effect: es('consciousness', 'moderate'), message: 'Metabolic clouding of consciousness.', real: 'hours–days' },
  { id: 'filtration-electrolytes', when: [s('filtration', 'failed')], after: 4, effect: es('electrolytes', 'severe'), message: 'Potassium rises and acid–base balance drifts.', real: 'hours–days' },
  { id: 'electrolytes-rhythm', when: [s('electrolytes', 'severe')], after: 4, effect: es('cardiac-rhythm', 'severe'), message: 'Hyperkalaemia sensitises the myocardium.', real: 'hours–days' },
  { id: 'rhythm-severe-heart-critical', when: [s('cardiac-rhythm', 'severe')], after: 5, effect: eo('heart', 'critical'), message: 'Arrhythmic arrest risk.', real: 'days' },
  { id: 'filtration-fluid-balance', when: [s('filtration', 'failed')], after: 4, effect: es('fluid-balance', 'severe'), message: 'Sodium and water are retained.', real: 'hours–days' },
  { id: 'fluid-balance-lungs', when: [s('fluid-balance', 'severe')], after: 3, effect: eo('lungs', 'moderate'), message: 'Pulmonary oedema.', real: 'hours–days' },
  { id: 'lungs-moderate-oxygenation', when: [o('lungs', 'moderate')], after: 3, effect: es('oxygenation', 'moderate'), message: 'Gas exchange is impaired.', real: 'hours' },
  { id: 'filtration-acidosis', when: [s('filtration', 'failed')], after: 5, effect: es('acid-base', 'severe'), message: 'Metabolic acidosis.', real: 'hours–days' },
  { id: 'acidosis-heart-moderate', when: [s('acid-base', 'severe')], after: 3, effect: eo('heart', 'moderate'), message: 'Contractility falls.', real: 'hours' },
  { id: 'electrolytes-consciousness', when: [s('electrolytes', 'severe')], after: 4, effect: es('consciousness', 'mild'), message: 'Electrolyte disturbance clouds cognition.', real: 'hours' },

  // --- Liver failure: metabolism and clearance ----------------------------
  { id: 'liver-detox', when: [o('liver')], after: 1, effect: es('detox', 'failed'), message: 'Hepatic clearance stops.', real: 'hours' },
  { id: 'detox-toxins', when: [s('detox', 'failed')], after: 4, effect: es('toxins', 'severe'), message: 'Ammonia and drugs accumulate.', real: 'hours–days' },
  { id: 'toxins-brain-severe', when: [s('toxins', 'severe')], after: 4, effect: eo('brain', 'severe'), message: 'Hepatic encephalopathy.', real: 'hours–days' },
  { id: 'liver-coagulation', when: [o('liver')], after: 3, effect: es('coagulation', 'severe'), message: 'Clotting factors fall.', real: 'hours–days' },
  { id: 'coagulation-perfusion', when: [s('coagulation', 'severe')], after: 3, effect: es('perfusion', 'moderate'), message: 'Bleeding risk and volume loss.', real: 'hours' },
  { id: 'liver-glucose', when: [o('liver')], after: 4, effect: es('glucose', 'severe'), message: 'Gluconeogenesis fails.', real: 'hours' },
  { id: 'glucose-brain', when: [s('glucose', 'severe')], after: 3, effect: eo('brain', 'moderate'), message: 'Neuroglycopenia.', real: 'hours' },
  { id: 'glucose-consciousness', when: [s('glucose', 'severe')], after: 4, effect: es('consciousness', 'moderate'), message: 'Hypoglycaemic confusion.', real: 'hours' },
  { id: 'liver-acidosis', when: [o('liver')], after: 6, effect: es('acid-base', 'moderate'), message: 'Lactate clearance falls.', real: 'hours' },
  { id: 'liver-kidneys', when: [o('liver')], after: 6, effect: eo('kidneys', 'mild'), message: 'Hepatorenal stress.', real: 'hours–days' },
  { id: 'liver-digestion', when: [o('liver')], after: 2, effect: es('digestion', 'mild'), message: 'Bile production is reduced.', real: 'days' },

  // --- Brain failure: loss of central control ------------------------------
  { id: 'brain-off-consciousness', when: [o('brain')], after: 0.2, effect: es('consciousness', 'failed'), message: 'Consciousness is lost.', real: 'immediate' },
  { id: 'brain-off-ventilation', when: [o('brain')], after: 0.5, effect: es('ventilation', 'failed'), message: 'Respiratory drive is lost.', real: 'seconds' },
  { id: 'brain-off-vasomotor', when: [o('brain')], after: 0.6, effect: es('vasomotor', 'failed'), message: 'Vasomotor tone is lost.', real: 'seconds' },
  { id: 'vasomotor-perfusion', when: [s('vasomotor', 'failed')], after: 0.5, effect: es('perfusion', 'failed'), message: 'Blood pressure collapses.', real: 'seconds–minutes' },
];
