/**
 * Single source of truth for colours shared by the 3D scene and the DOM UI.
 * Hex numbers go to three.js; hex strings go to CSS custom properties.
 *
 * Palette: a clinical mint terminal. Sterile green surfaces, warning orange,
 * critical red, and blood red/blue kept clearly distinct from severity.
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

const CSS_VARS = {
  '--bg': theme.bgHex,
  '--panel': theme.panelHex,
  '--panel-solid': theme.panelSolidHex,
  '--line': theme.lineHex,
  '--line-soft': theme.lineSoftHex,
  '--text': theme.textHex,
  '--text-bright': theme.textBrightHex,
  '--muted': theme.mutedHex,
  '--shadow': theme.shadowHex,
  '--accent': theme.accentHex,
  '--accent-soft': theme.accentSoftHex,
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

export function applyTheme(root = document.documentElement) {
  for (const [key, value] of Object.entries(CSS_VARS)) {
    root.style.setProperty(key, value);
  }
}
