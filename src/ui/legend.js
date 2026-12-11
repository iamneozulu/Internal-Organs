export function createLegend({ mount }) {
  mount.innerHTML = `
    <span class="legend-item"><span class="legend-dot oxygenated"></span>Oxygenated</span>
    <span class="legend-item"><span class="legend-dot deoxygenated"></span>Deoxygenated</span>
    <span class="legend-item legend-flow">Flow follows the comet trails</span>
  `;
}
