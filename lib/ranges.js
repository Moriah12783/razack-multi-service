// Paliers de « budget max » calculés à partir des prix réels d'une page.

// Plus petite valeur à un seul chiffre significatif (k × 10^n, k de 1 à 9)
// supérieure ou égale à v : 65 000 → 70 000, 85 000 → 90 000, 950 000 → 1 000 000.
// (Un arrondi 1/2/5 rangeait 90 % des locations auto sous un même palier.)
function roundUp(v) {
  const p = Math.pow(10, Math.floor(Math.log10(v)));
  return Math.ceil(v / p) * p;
}

function budgetSteps(prices) {
  const vals = prices.map(Number).filter(v => Number.isFinite(v) && v > 0).sort((a, b) => a - b);
  if (!vals.length) return [];
  const at = q => vals[Math.min(vals.length - 1, Math.ceil(q * vals.length) - 1)];
  const steps = [0.25, 0.5, 0.75, 1].map(q => roundUp(at(q)));
  return [...new Set(steps)];
}

module.exports = { budgetSteps };
