/**
 * Single source of truth for colours shared by the 3D scene and the DOM UI.
 * Hex numbers go to three.js; hex strings go to CSS custom properties.
 *
 * The base palette is a clinical mint terminal. The ambience scales from mint
 * through amber/red as the body's condition worsens; pathology colours and
 * blood red/blue stay fixed so their meaning never changes.
 */
export const theme = {
  bg: 0x06120f,
  bgHex: '#06120f',
  panelHex: '#0b1d19',
  panelSolidHex: '#0b1d19',
  line: 0x2e5a4c,
  lineHex: '#2e5a4c',
  lineSoftHex: 'rgba(132, 169, 154, 0.22)',
  textHex: '#d8f3e6',
  textBrightHex: '#f0fff8',
  mutedHex: '#84a99a',
  shadowHex: '#020b08',
  accent: 0x39f2b0,
  accentHex: '#39f2b0',
  accentSoftHex: 'rgba(57, 242, 176, 0.14)',
  goodHex: '#3ce07a',
  warnHex: '#ffb02e',
  dangerHex: '#ff3347',
  blood: {
    oxygenated: 0xff4d5e,
    oxygenatedHex: '#ff4d5e',
    deoxygenated: 0x3f82ff,
    deoxygenatedHex: '#3f82ff',
    transition: 0x9a5bd0,
  },
  severity: {
    none: 0x000000,
    mild: 0xd39a45,
    moderate: 0xffb02e,
    severe: 0xff8a1f,
    critical: 0xff3347,
    failed: 0x9c1f2b,
  },
  severityHex: {
    none: '#84a99a',
    mild: '#d39a45',
    moderate: '#ffb02e',
    severe: '#ff8a1f',
    critical: '#ff3347',
    failed: '#c22b38',
    off: '#5f7f72',
  },
  statusHex: {
    healthy: '#3ce07a',
    mild: '#d39a45',
    moderate: '#ffb02e',
    severe: '#ff8a1f',
    critical: '#ff3347',
    failed: '#ff3347',
    off: '#5f7f72',
  },
  offFill: 0x334d44,
  edgeOpacity: 0.6,
};

/**
 * Ambient palettes, keyed by the state returned from `overallStatus()`.
 * Only surfaces, borders, accent and stage lighting change; text and all
 * pathology/blood colours remain stable for contrast and meaning.
 */
export const CONDITION_AMBIENCE = {
  healthy: {
    bg: '#06120f',
    panel: '#0b1d19',
    panelSolid: '#0b1d19',
    surface: '#0e2620',
    surfaceRaised: '#143a30',
    surfaceOverlay: 'rgba(7, 22, 18, 0.95)',
    line: '#2e5a4c',
    lineSoft: 'rgba(132, 169, 154, 0.22)',
    accent: '#39f2b0',
    accentSoft: 'rgba(57, 242, 176, 0.14)',
    gridCell: 'rgba(57, 242, 176, 0.035)',
    gridStrong: 'rgba(57, 242, 176, 0.05)',
    stageGlow: 'rgba(45, 120, 96, 0.35)',
    stageBase: '#071612',
    wash: 'rgba(57, 242, 176, 0.012)',
    scanline: '0.5',
    track: '#164034',
  },
  mild: {
    bg: '#0d1207',
    panel: '#18200c',
    panelSolid: '#18200c',
    surface: '#1f2a0f',
    surfaceRaised: '#2b3a14',
    surfaceOverlay: 'rgba(15, 22, 8, 0.95)',
    line: '#5c6b2a',
    lineSoft: 'rgba(169, 180, 115, 0.22)',
    accent: '#e5d34a',
    accentSoft: 'rgba(229, 211, 74, 0.14)',
    gridCell: 'rgba(229, 211, 74, 0.03)',
    gridStrong: 'rgba(229, 211, 74, 0.045)',
    stageGlow: 'rgba(120, 110, 40, 0.32)',
    stageBase: '#111507',
    wash: 'rgba(229, 211, 74, 0.02)',
    scanline: '0.5',
    track: '#3a421a',
  },
  moderate: {
    bg: '#140f05',
    panel: '#211a08',
    panelSolid: '#211a08',
    surface: '#2a210b',
    surfaceRaised: '#3a2d10',
    surfaceOverlay: 'rgba(27, 22, 8, 0.95)',
    line: '#7a5a17',
    lineSoft: 'rgba(190, 160, 95, 0.22)',
    accent: '#ffb02e',
    accentSoft: 'rgba(255, 176, 46, 0.14)',
    gridCell: 'rgba(255, 176, 46, 0.03)',
    gridStrong: 'rgba(255, 176, 46, 0.045)',
    stageGlow: 'rgba(140, 90, 25, 0.32)',
    stageBase: '#151006',
    wash: 'rgba(255, 176, 46, 0.028)',
    scanline: '0.5',
    track: '#4a3510',
  },
  severe: {
    bg: '#170d05',
    panel: '#25150a',
    panelSolid: '#25150a',
    surface: '#2e1b0d',
    surfaceRaised: '#3f2511',
    surfaceOverlay: 'rgba(30, 18, 9, 0.96)',
    line: '#87411a',
    lineSoft: 'rgba(200, 140, 95, 0.22)',
    accent: '#ff8a1f',
    accentSoft: 'rgba(255, 138, 31, 0.14)',
    gridCell: 'rgba(255, 138, 31, 0.03)',
    gridStrong: 'rgba(255, 138, 31, 0.045)',
    stageGlow: 'rgba(150, 70, 25, 0.34)',
    stageBase: '#180f07',
    wash: 'rgba(255, 138, 31, 0.033)',
    scanline: '0.5',
    track: '#4c2a12',
  },
  critical: {
    bg: '#1a070a',
    panel: '#290d12',
    panelSolid: '#290d12',
    surface: '#321016',
    surfaceRaised: '#45161e',
    surfaceOverlay: 'rgba(35, 11, 15, 0.96)',
    line: '#8b2230',
    lineSoft: 'rgba(205, 120, 130, 0.22)',
    accent: '#ff3347',
    accentSoft: 'rgba(255, 51, 71, 0.14)',
    gridCell: 'rgba(255, 51, 71, 0.03)',
    gridStrong: 'rgba(255, 51, 71, 0.045)',
    stageGlow: 'rgba(150, 35, 50, 0.35)',
    stageBase: '#19090c',
    wash: 'rgba(255, 51, 71, 0.04)',
    scanline: '0.52',
    track: '#4d171f',
  },
  failed: {
    bg: '#140508',
    panel: '#22080d',
    panelSolid: '#22080d',
    surface: '#2a0a11',
    surfaceRaised: '#3a0d17',
    surfaceOverlay: 'rgba(30, 8, 12, 0.97)',
    line: '#6f1a26',
    lineSoft: 'rgba(180, 110, 120, 0.2)',
    accent: '#ff3347',
    accentSoft: 'rgba(255, 51, 71, 0.12)',
    gridCell: 'rgba(255, 51, 71, 0.025)',
    gridStrong: 'rgba(255, 51, 71, 0.04)',
    stageGlow: 'rgba(120, 25, 40, 0.4)',
    stageBase: '#13060a',
    wash: 'rgba(120, 10, 25, 0.055)',
    scanline: '0.55',
    track: '#41111a',
  },
};

export function ambientFor(state) {
  return CONDITION_AMBIENCE[state] ?? CONDITION_AMBIENCE.healthy;
}

const STATIC_VARS = {
  '--text': theme.textHex,
  '--text-bright': theme.textBrightHex,
  '--muted': theme.mutedHex,
  '--shadow': theme.shadowHex,
  '--good': theme.goodHex,
  '--warn': theme.warnHex,
  '--danger': theme.dangerHex,
  '--blood-red': theme.blood.oxygenatedHex,
  '--blood-blue': theme.blood.deoxygenatedHex,
  '--sev-mild': theme.severityHex.mild,
  '--sev-moderate': theme.severityHex.moderate,
  '--sev-severe': theme.severityHex.severe,
  '--sev-critical': theme.severityHex.critical,
  '--sev-failed': theme.severityHex.failed,
  '--sev-off': theme.severityHex.off,
};

/**
 * Applies the static + ambient palette to the document. Called once at boot
 * and again whenever the body condition changes.
 */
export function applyTheme(root = document.documentElement, state = 'healthy') {
  const ambience = ambientFor(state);
  root.dataset.condition = state;

  const vars = {
    ...STATIC_VARS,
    '--bg': ambience.bg,
    '--panel': ambience.panel,
    '--panel-solid': ambience.panelSolid,
    '--surface': ambience.surface,
    '--surface-raised': ambience.surfaceRaised,
    '--surface-overlay': ambience.surfaceOverlay,
    '--line': ambience.line,
    '--line-soft': ambience.lineSoft,
    '--accent': ambience.accent,
    '--accent-soft': ambience.accentSoft,
    '--grid-cell': ambience.gridCell,
    '--grid-strong': ambience.gridStrong,
    '--stage-glow': ambience.stageGlow,
    '--stage-base': ambience.stageBase,
    '--condition-wash': ambience.wash,
    '--scanline-opacity': ambience.scanline,
    '--track': ambience.track,
  };

  for (const [key, value] of Object.entries(vars)) {
    root.style.setProperty(key, value);
  }
}
