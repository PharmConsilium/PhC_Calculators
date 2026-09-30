/**
 * SCORE2-Diabetes — распределение риска в регионе very high (Appendix 1 / Figure 4).
 * Сегменты слева направо: ≥25%, 20–<25%, 15–<20%, 10–<15%, 5–<10%, <5%.
 * Значения — доля населения (%), сумма ≈ 100.
 */

export const CHART_AGES = [40, 45, 50, 55, 60, 65, 70];

/** @type {Record<'male'|'female', Record<number, number[]>>} */
export const DISTRIBUTION = {
  male: {
    40: [10, 12, 20, 32, 26, 0],
    45: [15, 15, 28, 32, 10, 0],
    50: [24, 22, 32, 21, 1, 0],
    55: [40, 28, 29, 3, 0, 0],
    60: [66, 28, 6, 0, 0, 0],
    65: [96, 4, 0, 0, 0, 0],
    70: [100, 0, 0, 0, 0, 0],
  },
  female: {
    40: [8, 10, 16, 24, 38, 4],
    45: [18, 13, 21, 28, 19, 1],
    50: [28, 18, 25, 26, 3, 0],
    55: [46, 23, 26, 5, 0, 0],
    60: [78, 18, 4, 0, 0, 0],
    65: [98, 2, 0, 0, 0, 0],
    70: [100, 0, 0, 0, 0, 0],
  },
};

export const BAND_COLORS = ['#5a1525', '#9e2130', '#d62828', '#e8b020', '#8fbc6a', '#336633'];

export const BAND_LABELS = ['≥25%', '20–<25%', '15–<20%', '10–<15%', '5–<10%', '<5%'];

/** @param {number} riskPercent @returns {0|1|2|3|4|5} */
export function riskBandIndex(riskPercent) {
  if (riskPercent >= 25) return 0;
  if (riskPercent >= 20) return 1;
  if (riskPercent >= 15) return 2;
  if (riskPercent >= 10) return 3;
  if (riskPercent >= 5) return 4;
  return 5;
}

/** @param {number} age */
export function snapChartAge(age) {
  if (age <= 42) return 40;
  if (age >= 68) return 70;
  return Math.round((age - 40) / 5) * 5 + 40;
}

/**
 * Позиция на оси Percent (0–100) для риска riskPercent.
 * @param {'male'|'female'} sex
 * @param {number} age
 * @param {number} riskPercent
 */
export function riskToChartX(sex, age, riskPercent) {
  const chartAge = snapChartAge(age);
  const widths = DISTRIBUTION[sex][chartAge];
  if (!widths) return 50;

  const bands = [
    { min: 25, max: 100, w: widths[0] },
    { min: 20, max: 25, w: widths[1] },
    { min: 15, max: 20, w: widths[2] },
    { min: 10, max: 15, w: widths[3] },
    { min: 5, max: 10, w: widths[4] },
    { min: 0, max: 5, w: widths[5] },
  ];

  let x = 0;
  for (const b of bands) {
    if (!b.w) continue;
    if (riskPercent >= b.min) {
      const span = b.max - b.min;
      const frac = span > 0 ? Math.min((riskPercent - b.min) / span, 1) : 0.5;
      return x + frac * b.w;
    }
    x += b.w;
  }
  return Math.min(x, 99);
}
