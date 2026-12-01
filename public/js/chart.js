/**
 * Standalone SVG Chart Generator
 * Renders lightweight, responsive SVG charts directly in vanilla JavaScript
 * with zero remote dependencies or third-party charting libraries.
 * Theme: Black + Electric Blue + Shiny Metallic Silver.
 */

const Chart = {
  renderBarChart(containerId, data = [], options = {}) {
    const container = document.getElementById(containerId);
    if (!container) return;

    if (!data || data.length === 0) {
      container.innerHTML = `
        <div style="color: var(--text-muted); font-size: 0.85rem; text-align: center; padding: 40px 0;">
          No data available to display chart.
        </div>
      `;
      return;
    }

    const width = 600;
    const height = 210;
    const padding = { top: 24, right: 20, bottom: 42, left: 52 };

    const chartWidth = width - padding.left - padding.right;
    const chartHeight = height - padding.top - padding.bottom;

    const maxValue = Math.max(...data.map(d => Number(d.value) || 0), 10);
    const barWidth = Math.min(48, Math.max(18, (chartWidth / data.length) - 16));
    const step = chartWidth / data.length;

    // SVG elements: Metallic silver grid lines and clear labels
    let gridLinesSvg = '';
    const gridSteps = 4;
    for (let i = 0; i <= gridSteps; i++) {
      const yVal = (maxValue / gridSteps) * i;
      const yPos = padding.top + chartHeight - (chartHeight * (i / gridSteps));
      gridLinesSvg += `
        <line x1="${padding.left}" y1="${yPos}" x2="${width - padding.right}" y2="${yPos}" stroke="#243247" stroke-dasharray="3,3" stroke-width="1" />
        <text x="${padding.left - 8}" y="${yPos + 4}" fill="#a7b4c7" font-size="10" font-family="-apple-system, BlinkMacSystemFont, sans-serif" text-anchor="end">${yVal.toFixed(0)}</text>
      `;
    }

    let barsSvg = '';
    let tableRows = '';
    const escXml = (str) => String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&apos;');

    data.forEach((d, idx) => {
      const val = Number(d.value) || 0;
      const barH = (val / maxValue) * chartHeight;
      const xPos = padding.left + (idx * step) + (step - barWidth) / 2;
      const yPos = padding.top + chartHeight - barH;
      const safeLabel = escXml(d.label);

      barsSvg += `
        <g class="chart-bar-group">
          <rect x="${xPos}" y="${yPos}" width="${barWidth}" height="${barH}" rx="4" fill="url(#barGradientElectric)" stroke="#60a5fa" stroke-width="0.5" />
          <text x="${xPos + barWidth / 2}" y="${yPos - 6}" fill="#f5f7fb" font-size="11" font-weight="700" font-family="-apple-system, BlinkMacSystemFont, sans-serif" text-anchor="middle">${val.toFixed(1)}</text>
          <text x="${xPos + barWidth / 2}" y="${height - 14}" fill="#c0c8d3" font-size="10" font-weight="500" font-family="-apple-system, BlinkMacSystemFont, sans-serif" text-anchor="middle">${safeLabel}</text>
        </g>
      `;

      tableRows += `<tr><td>${safeLabel}</td><td>${val.toFixed(2)} MWh</td></tr>`;
    });

    const svg = `
      <svg viewBox="0 0 ${width} ${height}" style="width: 100%; height: 100%; display: block;" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Energy Output Bar Chart">
        <title>Recent Solar Energy Production</title>
        <desc>Bar chart comparing recent energy outputs across recorded solar arrays in megawatt-hours</desc>
        <defs>
          <linearGradient id="barGradientElectric" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stop-color="#60a5fa" />
            <stop offset="40%" stop-color="#3b82f6" />
            <stop offset="100%" stop-color="#1d4ed8" />
          </linearGradient>
        </defs>
        ${gridLinesSvg}
        ${barsSvg}
      </svg>
      <div style="position: absolute; width: 1px; height: 1px; padding: 0; margin: -1px; overflow: hidden; clip: rect(0, 0, 0, 0); border: 0;" aria-live="polite">
        <table>
          <caption>Recent Solar Array Energy Output Table Equivalent</caption>
          <thead><tr><th>Array Label</th><th>Energy Output (MWh)</th></tr></thead>
          <tbody>${tableRows}</tbody>
        </table>
      </div>
    `;

    container.innerHTML = svg;
  }
};
