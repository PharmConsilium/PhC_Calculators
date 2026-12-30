/**
 * Количество NaHCO₃ для коррекции метаболического ацидоза
 * по формуле Мелленгаарда–Аструпа (Mellengaard–Astrup).
 *
 * ммоль = |BE| × масса (кг) × 0,3
 *
 * Источник: medicalc.pro/astrup
 */

/** Коэффициент объёма внеклеточной жидкости */
export const ECF_FACTOR = 0.3;

/** ммоль NaHCO₃ в 1 мл раствора */
export const MMOL_PER_ML = {
  pct4: 0.476,
  pct42: 0.4998,
  pct84: 0.9996,
};

/** Ориентировочная максимальная суточная доза для взрослых, мл 4%-го раствора */
export const MAX_DAILY_4PCT_ML = 315;

/** Рекомендуемая скорость введения, кап/мин */
export const INFUSION_RATE_DROPS_PER_MIN = 60;

export function roundHalfUp(value, decimals) {
  const factor = 10 ** decimals;
  return Math.round(value * factor + Number.EPSILON) / factor;
}

function parsePositive(value) {
  if (value === null || value === undefined) return null;
  const s = String(value).trim().replace(',', '.');
  if (!s || !/^\d+(\.\d+)?$/.test(s)) return null;
  const n = Number(s);
  return Number.isFinite(n) && n > 0 ? n : null;
}

/** BE: допускает знак «−» / «-» (дефицит оснований обычно отрицательный). */
function parseBe(value) {
  if (value === null || value === undefined) return null;
  const s = String(value).trim().replace(',', '.').replace('−', '-');
  if (!s || !/^-?\d+(\.\d+)?$/.test(s)) return null;
  const n = Number(s);
  return Number.isFinite(n) ? n : null;
}

export function solutionVolumes(mmol, decimals) {
  const d = decimals;
  return {
    volume4Ml: roundHalfUp(mmol / MMOL_PER_ML.pct4, d),
    volume42Ml: roundHalfUp(mmol / MMOL_PER_ML.pct42, d),
    volume84Ml: roundHalfUp(mmol / MMOL_PER_ML.pct84, d),
  };
}

export function bicarbonateAstrup(input) {
  const weight = parsePositive(input.weight);
  const be = parseBe(input.be);

  if (weight == null || be == null) {
    return { status: 'INVALID' };
  }

  const safeDecimals = 1;

  const beAbs = Math.abs(be);
  const mmol = roundHalfUp(beAbs * weight * ECF_FACTOR, safeDecimals);
  const volumes = solutionVolumes(mmol, safeDecimals);
  const needsCorrection = be < 0 && mmol > 0;

  let statusMessage;
  if (be >= 0) {
    statusMessage =
      be === 0
        ? 'Дефицит оснований не указан (BE = 0) — коррекция гидрокарбонатом не рассчитывается.'
        : 'BE не отрицательный — метаболический ацидоз по дефициту оснований не предполагается, коррекция не рассчитывается.';
  } else {
    statusMessage = 'Рассчитано ориентировочное количество NaHCO₃ по формуле Мелленгаарда–Аструпа.';
  }

  return {
    status: 'OK',
    weightKg: roundHalfUp(weight, 2),
    beMmolL: roundHalfUp(be, 2),
    beAbsMmolL: roundHalfUp(beAbs, 2),
    mmol,
    volume4Ml: volumes.volume4Ml,
    volume42Ml: volumes.volume42Ml,
    volume84Ml: volumes.volume84Ml,
    maxDaily4PctMl: MAX_DAILY_4PCT_ML,
    infusionRateDropsPerMin: INFUSION_RATE_DROPS_PER_MIN,
    needsCorrection,
    statusMessage,
    decimals: safeDecimals,
    interpretation: needsCorrection
      ? `${String(mmol).replace('.', ',')} ммоль NaHCO₃`
      : statusMessage,
  };
}

export function calculate(input) {
  const out = bicarbonateAstrup(input);
  if (out.status !== 'OK') throw new Error('Заполните все поля');
  return out;
}
