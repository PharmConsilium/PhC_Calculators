/**
 * SCORE2-Diabetes — 10-летний риск ССЗ при СД 2 типа (40–69 лет).
 * Регион: только очень высокий риск (калибровка SCORE2 Very high).
 * Источник: SCORE2-Diabetes Working Group, Eur Heart J. 2023;44:2544–2556.
 * ESC 2023 CVD in diabetes; MDCalc SCORE2-Diabetes.
 */

export const AGE_MIN = 40;
export const AGE_MAX = 69;
export const SBP_MIN = 90;
export const SBP_MAX = 200;
export const REGION = 'veryHigh';

/** scale1, scale2 — регион Very high (как SCORE2) */
const SCALES = {
  male: { scale1: 0.5836, scale2: 0.8294 },
  female: { scale1: 0.9412, scale2: 0.8329 },
};

const BASELINE = {
  male: 0.9605,
  female: 0.9776,
};

function parsePositive(value) {
  if (value === null || value === undefined) return null;
  const s = String(value).trim().replace(',', '.');
  if (!s || !/^\d+(\.\d+)?$/.test(s)) return null;
  const n = Number(s);
  return Number.isFinite(n) && n > 0 ? n : null;
}

function parseNonNegativeInt(value) {
  if (value === null || value === undefined) return null;
  const s = String(value).trim().replace(',', '.');
  if (!s || !/^\d+(\.\d+)?$/.test(s)) return null;
  const n = Number(s);
  if (!Number.isFinite(n) || n < 0) return null;
  return Math.trunc(n);
}

function asSex(value) {
  const s = String(value || '').toLowerCase();
  if (s === 'male' || s === 'm' || s === 'мужской') return 'male';
  if (s === 'female' || s === 'f' || s === 'женский') return 'female';
  return null;
}

function asSmoke(value) {
  if (value === true || value === 1 || value === '1' || value === 'yes' || value === 'да') return 1;
  if (value === false || value === 0 || value === '0' || value === 'no' || value === 'нет') return 0;
  return null;
}

function round1(value) {
  return Math.round(value * 10) / 10;
}

function calibrate(uncalibrated, scale1, scale2) {
  const unc = Math.min(Math.max(uncalibrated, 1e-15), 1 - 1e-15);
  return 1 - Math.exp(-Math.exp(scale1 + scale2 * Math.log(-Math.log(1 - unc))));
}

/**
 * Линейный предиктор SCORE2-Diabetes (diabetes всегда 1).
 * Центрирование: age 60/5, SBP 120/20, TC 6, HDL 1.3/0.5,
 * age at DM 50/5, HbA1c 31/9.34, ln(eGFR) 4.5/0.15.
 */
export function linearPredictor(sex, age, smoker, sbp, tc, hdl, diabetesAge, hba1c, egfr) {
  const cage = (age - 60) / 5;
  const csbp = (sbp - 120) / 20;
  const ctc = tc - 6;
  const chdl = (hdl - 1.3) / 0.5;
  const cdmAge = (diabetesAge - 50) / 5;
  const chba = (hba1c - 31) / 9.34;
  const ceg = (Math.log(egfr) - 4.5) / 0.15;

  if (sex === 'male') {
    return (
      0.5368 * cage +
      0.4774 * smoker +
      0.1322 * csbp +
      0.6457 +
      0.1102 * ctc +
      -0.1087 * chdl +
      -0.0672 * cage * smoker +
      -0.0268 * cage * csbp +
      -0.0983 * cage +
      -0.0181 * cage * ctc +
      0.0095 * cage * chdl +
      -0.0998 * cdmAge +
      0.0955 * chba +
      -0.0591 * ceg +
      0.0058 * ceg * ceg +
      -0.0134 * chba * cage +
      0.0115 * ceg * cage
    );
  }

  return (
    0.6624 * cage +
    0.6139 * smoker +
    0.1421 * csbp +
    0.8096 +
    0.1127 * ctc +
    -0.1568 * chdl +
    -0.1122 * cage * smoker +
    -0.0167 * cage * csbp +
    -0.1272 * cage +
    -0.02 * cage * ctc +
    0.0186 * cage * chdl +
    -0.118 * cdmAge +
    0.1173 * chba +
    -0.064 * ceg +
    0.0062 * ceg * ceg +
    -0.0196 * chba * cage +
    0.0169 * ceg * cage
  );
}

/**
 * Категории риска при СД 2 типа (ESC 2023).
 * @returns {{ key: string, label: string }}
 */
export function classifyRisk(riskPercent) {
  const x = riskPercent;
  if (x < 5) return { key: 'low', label: 'низкий риск' };
  if (x < 10) return { key: 'moderate', label: 'умеренный риск' };
  if (x < 20) return { key: 'high', label: 'высокий риск' };
  return { key: 'veryHigh', label: 'очень высокий риск' };
}

/**
 * @param {{
 *   sex?: string,
 *   age?: number|string,
 *   smoker?: boolean|number|string,
 *   sbp?: number|string,
 *   totalChol?: number|string,
 *   hdl?: number|string,
 *   diabetesAge?: number|string,
 *   hba1c?: number|string,
 *   egfr?: number|string,
 * }} input
 */
export function score2DiabetesRisk(input = {}) {
  const sex = asSex(input.sex);
  const age = parseNonNegativeInt(input.age);
  const smoker = asSmoke(input.smoker);
  const sbp = parsePositive(input.sbp);
  const totalChol = parsePositive(input.totalChol);
  const hdl = parsePositive(input.hdl);
  const diabetesAge = parseNonNegativeInt(input.diabetesAge);
  const hba1c = parsePositive(input.hba1c);
  const egfr = parsePositive(input.egfr);

  const missing = [];
  if (!sex) missing.push('sex');
  if (age === null) missing.push('age');
  if (smoker === null) missing.push('smoker');
  if (sbp === null) missing.push('sbp');
  if (totalChol === null) missing.push('totalChol');
  if (hdl === null) missing.push('hdl');
  if (diabetesAge === null) missing.push('diabetesAge');
  if (hba1c === null) missing.push('hba1c');
  if (egfr === null) missing.push('egfr');

  if (missing.length) {
    return { ok: false, missing, error: 'Заполните все поля' };
  }

  if (age < AGE_MIN || age > AGE_MAX) {
    return {
      ok: false,
      error: `SCORE2-Diabetes применим в возрасте ${AGE_MIN}–${AGE_MAX} лет. При ≥70 лет используйте SCORE2-OP.`,
    };
  }
  if (sbp < SBP_MIN || sbp > SBP_MAX) {
    return { ok: false, error: `САД вне диапазона ${SBP_MIN}–${SBP_MAX} мм рт.ст.` };
  }
  if (hdl >= totalChol) {
    return { ok: false, error: 'ХС ЛПВП должен быть меньше общего холестерина' };
  }
  if (diabetesAge > age) {
    return { ok: false, error: 'Возраст диагностики СД не может превышать возраст пациента' };
  }
  if (diabetesAge < 1) {
    return { ok: false, error: 'Укажите возраст диагностики сахарного диабета 2 типа' };
  }
  if (hba1c < 20 || hba1c > 200) {
    return { ok: false, error: 'HbA1c обычно в диапазоне 20–200 ммоль/моль' };
  }
  if (egfr < 5 || egfr > 200) {
    return { ok: false, error: 'СКФ обычно в диапазоне 5–200 мл/мин/1,73 м²' };
  }

  const lp = linearPredictor(sex, age, smoker, sbp, totalChol, hdl, diabetesAge, hba1c, egfr);
  const uncalibrated = 1 - BASELINE[sex] ** Math.exp(lp);
  const { scale1, scale2 } = SCALES[sex];
  const calibrated = calibrate(uncalibrated, scale1, scale2);
  const riskPercent = round1(calibrated * 100);
  const category = classifyRisk(riskPercent);

  return {
    ok: true,
    model: 'SCORE2-Diabetes',
    region: REGION,
    riskPercent,
    category,
    text: `SCORE2-Diabetes: ${String(riskPercent).replace('.', ',')}% за 10 лет (${category.label})`,
  };
}

export function calculate(input) {
  const out = score2DiabetesRisk(input);
  if (!out.ok) {
    return {
      ok: false,
      error: out.error || 'Ошибка расчёта',
      missing: out.missing || [],
      riskPercent: null,
      category: null,
      text: out.error || 'Ошибка расчёта',
    };
  }
  return {
    ok: true,
    riskPercent: out.riskPercent,
    category: out.category,
    model: out.model,
    region: out.region,
    text: out.text,
  };
}
