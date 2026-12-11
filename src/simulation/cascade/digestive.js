const o = (organ, atLeast = 'failed') => ({ organ, atLeast });
const s = (system, atLeast = "severe") => ({ system, atLeast });
const eo = (organ, set = "failed") => ({ organ, set });
const es = (system, set = "severe") => ({ system, set });

/** Non-vital organs: digestion, filtration support, immunity and endocrine. */
export const DIGESTIVE_EDGES = [
  // Stomach
  { id: 'stomach-digestion', when: [o('stomach')], after: 2, effect: es('digestion', 'moderate'), message: 'Gastric digestion and emptying stop.', real: 'hours' },
  { id: 'digestion-absorption', when: [s('digestion', 'moderate')], after: 4, effect: es('absorption', 'mild'), message: 'Nutrient breakdown is less efficient.', real: 'days' },
  { id: 'stomach-absorption', when: [o('stomach')], after: 6, effect: es('absorption', 'mild'), message: 'Iron and B12 absorption decline.', real: 'months' },

  // Small intestine
  { id: 'gut-absorption', when: [o('small-intestine')], after: 2, effect: es('absorption', 'severe'), message: 'Most nutrient absorption stops.', real: 'hours–days' },
  { id: 'absorption-glucose', when: [s('absorption', 'severe')], after: 4, effect: es('glucose', 'severe'), message: 'Malnutrition causes hypoglycaemia.', real: 'days' },
  { id: 'absorption-electrolytes', when: [s('absorption', 'severe')], after: 4, effect: es('electrolytes', 'moderate'), message: 'Fluid and electrolyte losses mount.', real: 'hours–days' },
  { id: 'electrolytes-rhythm-mild', when: [s('electrolytes', 'moderate')], after: 5, effect: es('cardiac-rhythm', 'mild'), message: 'Electrolyte shifts irritate the heart.', real: 'days' },
  { id: 'absorption-nutrition', when: [s('absorption', 'severe')], after: 3, effect: es('nutrition', 'severe'), message: 'Calorie and protein intake fail.', real: 'days' },

  // Large intestine
  { id: 'colon-fluid-balance', when: [o('large-intestine')], after: 2, effect: es('fluid-balance', 'moderate'), message: 'Colonic water reabsorption is lost.', real: 'hours–days' },
  { id: 'fluid-balance-perfusion', when: [s('fluid-balance', 'moderate')], after: 4, effect: es('perfusion', 'mild'), message: 'Volume depletion lowers blood pressure.', real: 'hours–days' },

  // Pancreas
  { id: 'pancreas-digestion', when: [o('pancreas')], after: 2, effect: es('digestion', 'moderate'), message: 'Pancreatic enzymes are absent.', real: 'hours–days' },
  { id: 'pancreas-glucose', when: [o('pancreas')], after: 3, effect: es('glucose', 'severe'), message: 'Insulin and glucagon are lost.', real: 'hours–days' },
  { id: 'pancreas-acidosis', when: [o('pancreas')], after: 5, effect: es('acid-base', 'moderate'), message: 'Bicarbonate secretion falls.', real: 'days' },

  // Spleen
  { id: 'spleen-immunity', when: [o('spleen')], after: 2, effect: es('immunity', 'moderate'), message: 'Splenic immune filtering is lost.', real: 'days–weeks' },
  { id: 'immunity-infection', when: [s('immunity', 'moderate')], after: 4, effect: es('infection-risk', 'severe'), message: 'Risk of encapsulated bacterial sepsis rises.', real: 'lifetime' },
  { id: 'spleen-blood-filter', when: [o('spleen')], after: 3, effect: es('blood-filter', 'mild'), message: 'Clearance of aged red cells falls.', real: 'days' },

  // Bladder
  { id: 'bladder-storage', when: [o('bladder')], after: 1, effect: es('urine-storage', 'failed'), message: 'Urine cannot be stored or voided normally.', real: 'hours' },
  { id: 'storage-filtration', when: [s('urine-storage', 'failed')], after: 3, effect: es('filtration', 'moderate'), message: 'Back-pressure transmits to the kidneys.', real: 'hours–days' },
  { id: 'filtration-moderate-toxins', when: [s('filtration', 'moderate')], after: 4, effect: es('toxins', 'mild'), message: 'Waste clearance begins to fall.', real: 'days' },
  { id: 'storage-infection', when: [s('urine-storage', 'failed')], after: 5, effect: es('infection-risk', 'moderate'), message: 'Urinary stasis invites infection.', real: 'days' },

  // Gallbladder
  { id: 'gallbladder-bile', when: [o('gallbladder')], after: 2, effect: es('bile-flow', 'moderate'), message: 'Bile storage and concentration are lost.', real: 'hours' },
  { id: 'bile-digestion', when: [s('bile-flow', 'moderate')], after: 3, effect: es('digestion', 'mild'), message: 'Fat digestion is less efficient.', real: 'days' },
  { id: 'bile-liver', when: [s('bile-flow', 'moderate')], after: 5, effect: eo('liver', 'mild'), message: 'Bile duct pressure changes.', real: 'days' },

  // Oesophagus
  { id: 'oesophagus-nutrition', when: [o('oesophagus')], after: 2, effect: es('nutrition', 'severe'), message: 'Swallowing becomes impossible.', real: 'hours–days' },
  { id: 'nutrition-glucose', when: [s('nutrition', 'severe')], after: 3, effect: es('glucose', 'moderate'), message: 'Poor intake lowers blood glucose.', real: 'days' },
  { id: 'oesophagus-aspiration', when: [o('oesophagus')], after: 2, effect: es('aspiration-risk', 'moderate'), message: 'Food and saliva can enter the airway.', real: 'hours' },
  { id: 'aspiration-lungs', when: [s('aspiration-risk', 'moderate')], after: 3, effect: eo('lungs', 'mild'), message: 'Aspiration pneumonitis risk.', real: 'hours' },

  // Trachea
  { id: 'trachea-ventilation', when: [o('trachea')], after: 1, effect: es('ventilation', 'failed'), message: 'The airway is obstructed.', real: 'minutes' },

  // Thyroid
  { id: 'thyroid-metabolism', when: [o('thyroid')], after: 2, effect: es('metabolism', 'severe'), message: 'Metabolic rate falls.', real: 'days–weeks' },
  { id: 'metabolism-temperature', when: [s('metabolism', 'severe')], after: 3, effect: es('temperature', 'moderate'), message: 'Cold intolerance.', real: 'days' },
  { id: 'metabolism-rhythm', when: [s('metabolism', 'severe')], after: 4, effect: es('cardiac-rhythm', 'mild'), message: 'Bradycardia.', real: 'days' },
  { id: 'metabolism-consciousness', when: [s('metabolism', 'severe')], after: 5, effect: es('consciousness', 'mild'), message: 'Lethargy and slowed cognition.', real: 'days' },

  // Adrenal glands
  { id: 'adrenals-stress', when: [o('adrenals')], after: 1, effect: es('stress-response', 'failed'), message: 'Cortisol and aldosterone are lost.', real: 'hours' },
  { id: 'stress-response-perfusion', when: [s('stress-response', 'failed')], after: 2, effect: es('perfusion', 'critical'), message: 'Vasodilatory shock.', real: 'hours' },
  { id: 'stress-response-electrolytes', when: [s('stress-response', 'failed')], after: 3, effect: es('electrolytes', 'severe'), message: 'Hyponatraemia and hyperkalaemia.', real: 'hours' },
  { id: 'stress-response-glucose', when: [s('stress-response', 'failed')], after: 3, effect: es('glucose', 'moderate'), message: 'Impaired counter-regulation.', real: 'hours' },
];
