/**
 * Organ registry. Pure data: no imports, no logic.
 *
 * position      anatomical centre in metres (patient-left = +x, front = +z)
 * targetHeight  the size a loaded GLB is normalised to
 * placeholder   generic flat primitives used until a model exists
 * model         optional explicit asset path; defaults to /models/<id>.glb
 */
export const ORGANS = [
  {
    id: 'brain',
    name: 'Brain',
    vital: true,
    position: [0, 1.6, 0.005],
    splayPosition: [0, 1.69, 0.02],
    targetHeight: 0.2,
    summary:
      'The control centre. It reads the body constantly and issues the commands that keep every other organ working together.',
    responsibilities: [
      'Consciousness, thought, memory and emotion',
      'Breathing and heart-rate control via the brainstem',
      'Blood-pressure and body-temperature regulation',
      'Movement, senses and hormone signalling',
    ],
    supports: ['Consciousness', 'Ventilation', 'Vasomotor tone', 'Endocrine control'],
    bloodSupply: 'Carotid and vertebral arteries',
    fill: 0xc98fa3,
    placeholder: {
      parts: [
        { shape: 'sphere', radius: 0.095, scale: [1, 0.9, 1.1] },
        { shape: 'sphere', radius: 0.045, offset: [0, -0.06, -0.07], scale: [1.3, 0.7, 0.9] },
      ],
    },
  },
  {
    id: 'heart',
    name: 'Heart',
    vital: true,
    position: [0.035, 1.205, 0.055],
    splayPosition: [0.12, 1.29, 0.18],
    targetHeight: 0.13,
    summary:
      'A double pump. The right side sends blood to the lungs; the left side drives oxygenated blood to every tissue in the body.',
    responsibilities: [
      'Maintains cardiac output and blood pressure',
      'Pumps deoxygenated blood to the lungs',
      'Delivers oxygenated blood to the systemic circulation',
      'Sets the rhythm that times every pulse of flow',
    ],
    supports: ['Circulation', 'Perfusion', 'Blood pressure'],
    bloodSupply: 'Coronary arteries',
    fill: 0xb8495a,
    placeholder: {
      parts: [
        { shape: 'capsule', radius: 0.04, length: 0.052, rotation: [0.25, 0, -0.35] },
        { shape: 'sphere', radius: 0.032, offset: [0.032, 0.028, -0.006] },
      ],
    },
  },
  {
    id: 'lungs',
    name: 'Lungs',
    vital: true,
    position: [0, 1.28, 0],
    splayPosition: [-0.22, 1.35, -0.08],
    targetHeight: 0.24,
    summary:
      'The gas-exchange surface. Every red blood cell is reloaded with oxygen here, and carbon dioxide is unloaded.',
    responsibilities: [
      'Oxygenate venous blood and remove carbon dioxide',
      'Regulate blood pH through breathing rate',
      'Filter small clots and particles from venous blood',
      'Provide the airflow that makes speech possible',
    ],
    supports: ['Oxygenation', 'Ventilation', 'Acid–base balance'],
    bloodSupply: 'Pulmonary and bronchial arteries',
    fill: 0x9fb3c8,
    placeholder: {
      parts: [
        { shape: 'sphere', radius: 0.1, offset: [-0.095, 0, 0], scale: [0.72, 1.28, 0.62] },
        { shape: 'sphere', radius: 0.1, offset: [0.095, 0, 0], scale: [0.72, 1.28, 0.62] },
      ],
    },
  },
  {
    id: 'kidneys',
    name: 'Kidneys',
    vital: true,
    position: [0, 1.01, -0.055],
    splayPosition: [0, 0.98, -0.3],
    targetHeight: 0.1,
    summary:
      'The filtration plant. Roughly a fifth of every heartbeat reaches the kidneys, where waste, salt and water are tuned.',
    responsibilities: [
      'Filter urea, creatinine and drugs from the blood',
      'Balance sodium, potassium and acid–base status',
      'Control blood volume and therefore blood pressure',
      'Produce erythropoietin and activate vitamin D',
    ],
    supports: ['Filtration', 'Electrolytes', 'Fluid balance', 'Acid–base balance'],
    bloodSupply: 'Renal arteries',
    fill: 0x8f6f5a,
    placeholder: {
      parts: [
        {
          shape: 'capsule',
          radius: 0.028,
          length: 0.045,
          offset: [-0.095, 0, 0],
          rotation: [0, 0, -0.16],
        },
        {
          shape: 'capsule',
          radius: 0.028,
          length: 0.045,
          offset: [0.095, 0.01, 0],
          rotation: [0, 0, 0.16],
        },
      ],
    },
  },
  {
    id: 'liver',
    name: 'Liver',
    vital: true,
    position: [-0.065, 1.1, 0.015],
    splayPosition: [-0.4, 1.1, 0.1],
    targetHeight: 0.11,
    summary:
      'The chemical factory. It processes everything absorbed from the gut before that blood reaches the rest of the body.',
    responsibilities: [
      'Detoxify ammonia, drugs and alcohol',
      'Produce clotting factors and albumin',
      'Store and release glucose between meals',
      'Make bile and process absorbed nutrients',
    ],
    supports: ['Detoxification', 'Coagulation', 'Glucose', 'Bile flow'],
    bloodSupply: 'Hepatic artery and portal vein',
    fill: 0xa46b4f,
    placeholder: {
      parts: [
        {
          shape: 'sphere',
          radius: 0.08,
          scale: [1.34, 0.6, 0.86],
          rotation: [0, 0, 0.08],
        },
      ],
    },
  },
  {
    id: 'stomach',
    name: 'Stomach',
    vital: false,
    position: [0.075, 1.105, 0.005],
    splayPosition: [0.38, 1.09, 0.1],
    targetHeight: 0.13,
    summary:
      'A muscular mixing chamber that begins protein digestion and controls how quickly food enters the intestine.',
    responsibilities: [
      'Store food and mix it with acid and enzymes',
      'Begin protein digestion with pepsin',
      'Kill ingested microbes with hydrochloric acid',
      'Release food into the small intestine at a controlled rate',
    ],
    supports: ['Digestion', 'Nutrient absorption', 'Infection barrier'],
    bloodSupply: 'Gastric arteries',
    fill: 0xb07a62,
    placeholder: {
      parts: [
        { shape: 'sphere', radius: 0.05, scale: [0.9, 1.3, 0.78], rotation: [0, 0, -0.28] },
      ],
    },
  },
  {
    id: 'small-intestine',
    name: 'Small intestine',
    vital: false,
    position: [0, 0.94, 0.03],
    splayPosition: [-0.26, 0.79, 0.18],
    targetHeight: 0.16,
    summary:
      'The main absorption surface. Most nutrients, minerals and water cross into the blood here.',
    responsibilities: [
      'Absorb the majority of digested nutrients',
      'Absorb water, electrolytes and vitamins',
      'Complete digestion with pancreatic and intestinal enzymes',
      'Move contents onward by peristalsis',
    ],
    supports: ['Nutrient absorption', 'Fluid balance', 'Electrolytes'],
    bloodSupply: 'Mesenteric arteries',
    fill: 0xc08b6a,
    placeholder: {
      parts: [{ shape: 'torus', radius: 0.064, tube: 0.022, rotation: [Math.PI / 2, 0, 0] }],
    },
  },
  {
    id: 'large-intestine',
    name: 'Large intestine',
    vital: false,
    position: [0, 0.9, -0.012],
    splayPosition: [0.26, 0.78, -0.06],
    targetHeight: 0.18,
    summary:
      'Reclaims water and electrolytes from what the small intestine leaves behind, then stores waste.',
    responsibilities: [
      'Reabsorb water and sodium from stool',
      'Host the gut microbiome',
      'Store and expel waste',
      'Absorb some vitamins produced by bacteria',
    ],
    supports: ['Fluid balance', 'Electrolytes', 'Infection barrier'],
    bloodSupply: 'Superior and inferior mesenteric arteries',
    fill: 0xb27f66,
    placeholder: {
      parts: [
        {
          shape: 'torus',
          radius: 0.107,
          tube: 0.024,
          rotation: [Math.PI / 2, 0, 0],
          scale: [1, 1, 0.78],
        },
      ],
    },
  },
  {
    id: 'pancreas',
    name: 'Pancreas',
    vital: false,
    position: [0.035, 1.055, -0.035],
    splayPosition: [0.18, 1.0, -0.2],
    targetHeight: 0.13,
    summary:
      'Two glands in one: digestive enzymes go to the gut, while insulin and glucagon go to the blood.',
    responsibilities: [
      'Secrete enzymes that digest fat, protein and starch',
      'Secrete bicarbonate to neutralise stomach acid',
      'Release insulin to lower blood glucose',
      'Release glucagon to raise blood glucose',
    ],
    supports: ['Digestion', 'Glucose', 'Acid–base balance'],
    bloodSupply: 'Pancreatic branches of the splenic artery',
    fill: 0xc8a05a,
    placeholder: {
      parts: [
        { shape: 'capsule', radius: 0.016, length: 0.09, rotation: [0, 0, Math.PI / 2] },
      ],
    },
  },
  {
    id: 'spleen',
    name: 'Spleen',
    vital: false,
    position: [0.155, 1.115, -0.01],
    splayPosition: [0.52, 1.16, -0.04],
    targetHeight: 0.085,
    summary:
      'A blood filter and immune watchtower on the left side of the abdomen.',
    responsibilities: [
      'Filter aged red blood cells from circulation',
      'Mount immune responses to blood-borne microbes',
      'Store platelets and some white blood cells',
      'Produce antibodies against encapsulated bacteria',
    ],
    supports: ['Immunity', 'Blood filtering'],
    bloodSupply: 'Splenic artery',
    fill: 0x7a5a6a,
    placeholder: {
      parts: [{ shape: 'sphere', radius: 0.038, scale: [0.8, 1.1, 0.72] }],
    },
  },
  {
    id: 'bladder',
    name: 'Bladder',
    vital: false,
    position: [0, 0.79, 0.035],
    splayPosition: [0, 0.6, 0.12],
    targetHeight: 0.07,
    summary:
      'A compliant storage sac that keeps urine away from the kidneys until it is convenient to void.',
    responsibilities: [
      'Store urine delivered by the ureters',
      'Signal fullness through stretch receptors',
      'Empty under voluntary control',
      'Protect the kidneys from back-pressure',
    ],
    supports: ['Urine storage', 'Filtration'],
    bloodSupply: 'Vesical arteries',
    fill: 0xc9b26a,
    placeholder: {
      parts: [{ shape: 'sphere', radius: 0.032, scale: [1, 0.95, 0.9] }],
    },
  },
  {
    id: 'gallbladder',
    name: 'Gallbladder',
    vital: false,
    position: [-0.035, 1.045, 0.055],
    splayPosition: [-0.52, 0.98, 0.2],
    targetHeight: 0.06,
    summary:
      'Stores and concentrates bile, then squeezes it into the intestine when fat arrives.',
    responsibilities: [
      'Store bile produced by the liver',
      'Concentrate bile by absorbing water',
      'Release bile after a fatty meal',
      'Help emulsify dietary fat',
    ],
    supports: ['Bile flow', 'Digestion'],
    bloodSupply: 'Cystic artery',
    fill: 0x6f8a5a,
    placeholder: {
      parts: [{ shape: 'sphere', radius: 0.022, scale: [1, 1.4, 1], rotation: [0, 0, 0.3] }],
    },
  },
  {
    id: 'oesophagus',
    name: 'Oesophagus',
    vital: false,
    position: [-0.005, 1.28, -0.022],
    splayPosition: [-0.14, 1.38, -0.08],
    targetHeight: 0.28,
    summary:
      'A muscular tube that moves swallowed food to the stomach by coordinated peristalsis.',
    responsibilities: [
      'Transport food and drink to the stomach',
      'Coordinate swallowing with the airway',
      'Prevent reflux with sphincters at both ends',
    ],
    supports: ['Nutrition', 'Digestion'],
    bloodSupply: 'Oesophageal branches of the aorta',
    fill: 0xa88b7a,
    placeholder: {
      parts: [{ shape: 'cylinder', radiusTop: 0.011, radiusBottom: 0.011, height: 0.28 }],
    },
  },
  {
    id: 'trachea',
    name: 'Trachea',
    vital: false,
    position: [0, 1.38, 0.002],
    splayPosition: [-0.04, 1.47, 0.04],
    targetHeight: 0.14,
    summary:
      'The main airway: a cartilage-reinforced tube carrying air between the larynx and the bronchi.',
    responsibilities: [
      'Conduct air to and from the lungs',
      'Trap particles in mucus and move them upward',
      'Keep the airway open with cartilage rings',
    ],
    supports: ['Ventilation', 'Oxygenation'],
    bloodSupply: 'Thyroid and bronchial arteries',
    fill: 0x90a8b8,
    placeholder: {
      parts: [{ shape: 'cylinder', radiusTop: 0.013, radiusBottom: 0.013, height: 0.14 }],
    },
  },
  {
    id: 'thyroid',
    name: 'Thyroid',
    vital: false,
    position: [0, 1.455, 0.035],
    splayPosition: [0, 1.53, 0.16],
    targetHeight: 0.045,
    summary:
      'The metabolism thermostat, sitting in front of the trachea just below the larynx.',
    responsibilities: [
      'Set basal metabolic rate with T3 and T4',
      'Regulate heat production and body temperature',
      'Support growth and development',
      'Fine-tune heart rate and gut motility',
    ],
    supports: ['Metabolism', 'Temperature', 'Cardiac rhythm'],
    bloodSupply: 'Superior and inferior thyroid arteries',
    fill: 0xb06a6a,
    placeholder: {
      parts: [
        { shape: 'sphere', radius: 0.016, offset: [-0.022, 0, 0] },
        { shape: 'sphere', radius: 0.016, offset: [0.022, 0, 0] },
        { shape: 'box', size: [0.02, 0.012, 0.016], offset: [0, -0.004, 0.002] },
      ],
    },
  },
  {
    id: 'adrenals',
    name: 'Adrenal glands',
    vital: false,
    position: [0, 1.072, -0.055],
    splayPosition: [0.02, 1.07, -0.38],
    targetHeight: 0.035,
    summary:
      'Caps of hormone tissue on top of each kidney. They tune salt balance and mount the stress response.',
    responsibilities: [
      'Release cortisol for stress and metabolism',
      'Release aldosterone to retain sodium',
      'Release adrenaline for fight-or-flight',
      'Support blood pressure and glucose availability',
    ],
    supports: ['Stress response', 'Electrolytes', 'Perfusion'],
    bloodSupply: 'Superior, middle and inferior suprarenal arteries',
    fill: 0xcaa25a,
    placeholder: {
      parts: [
        { shape: 'tetra', radius: 0.021, offset: [-0.095, 0.004, 0] },
        { shape: 'tetra', radius: 0.021, offset: [0.095, 0.004, 0] },
      ],
    },
  },
];

export const ORGAN_BY_ID = Object.fromEntries(ORGANS.map((organ) => [organ.id, organ]));
export const VITAL_ORGANS = ORGANS.filter((organ) => organ.vital);
export const OTHER_ORGANS = ORGANS.filter((organ) => !organ.vital);
