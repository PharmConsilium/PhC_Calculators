/**
 * Прогноз летального исхода при сепсисе и инфекции Clostridioides difficile (ИКД).
 * Бинарная логистическая регрессия по SOFA, частоте жидкого стула и IL-6;
 * при P ≥ 0,354 — уточнение по токсину A (TcdA).
 * SOFA: либо готовый балл, либо расчёт по компонентам (sofaScore).
 */

import { sofaScore } from '../sofa/calc.js';

export const THRESHOLDS = {
  sofa: 4,
  stool: 6,
  il6: 43.03,
  pCutoff: 0.354,
  tcda: 764.18,
};

export const COEF = {
  intercept: -2.8003,
  a: 0.3453,
  b: 1.8543,
  c: 2.5889,
};

export function toBinaryA(sofa) {
  return Number(sofa) >= THRESHOLDS.sofa ? 1 : 0;
}

export function toBinaryB(stool) {
  const raw = String(stool ?? '').trim().toLowerCase();
  if (raw === 'lt6' || raw === '0') return 0;
  if (raw === 'ge6' || raw === '1') return 1;
  return Number(stool) >= THRESHOLDS.stool ? 1 : 0;
}

export function toBinaryC(il6) {
  const raw = String(il6 ?? '').trim().toLowerCase();
  if (raw === 'lt43' || raw === '0') return 0;
  if (raw === 'ge43' || raw === '1') return 1;
  return Number(il6) >= THRESHOLDS.il6 ? 1 : 0;
}

export function computeZ(a, b, c) {
  return COEF.intercept + COEF.a * a + COEF.b * b + COEF.c * c;
}

/** P = e^Z / (1 + e^Z); e — основание натурального логарифма (≈ 2,72). */
export function computeP(z) {
  const ez = Math.exp(z);
  return ez / (1 + ez);
}

export function interpretPrimary(p) {
  if (p < THRESHOLDS.pCutoff) {
    return {
      riskGroup: 'low',
      category: 'low',
      interpretation:
        'Группа более низкой расчетной вероятности летального исхода (P < 0,354). Наблюдение и лечение продолжают в соответствии с клиническим состоянием пациента и действующими клиническими протоколами.',
      needTcda: false,
    };
  }
  return {
    riskGroup: 'high',
    category: 'high',
    interpretation:
      'Группа повышенной расчетной вероятности летального исхода (P ≥ 0,354). Для уточнения прогноза укажите концентрацию TcdA в сыворотке крови.',
    needTcda: true,
  };
}

export function resolveTcdaValue(raw) {
  if (raw === undefined || raw === null || raw === '') return { value: null };
  const s = String(raw).trim().toLowerCase();
  if (s === 'lt764') return { value: THRESHOLDS.tcda - 0.01 };
  if (s === 'ge764') return { value: THRESHOLDS.tcda };
  const parsed = parseRequiredNumber(raw, 'TcdA');
  if (parsed.error) return parsed;
  if (parsed.value < 0) return { error: 'TcdA не может быть отрицательным' };
  return { value: parsed.value };
}

export function interpretTcda(tcda) {
  if (tcda < THRESHOLDS.tcda) {
    return {
      tcdaGroup: 'elevated',
      category: 'high',
      interpretation:
        'Группа повышенной расчетной вероятности летального исхода. Усиленное динамическое наблюдение с повторной оценкой SOFA и контролем эффективности проводимой терапии.',
    };
  }
  return {
    tcdaGroup: 'adverse',
    category: 'critical',
    interpretation:
      'Дополнительный неблагоприятный прогностический признак. Проводят внеплановую оценку тяжести состояния, исключают осложненное течение ИКД, оценивают эффективность антибактериальной терапии, необходимость ее коррекции и проведения дополнительных диагностических и лечебных мероприятий.',
  };
}

function parseRequiredNumber(raw, label) {
  if (raw === undefined || raw === null || raw === '') {
    return { error: `Укажите ${label}` };
  }
  const n = Number(String(raw).replace(',', '.'));
  if (!Number.isFinite(n)) {
    return { error: `${label}: введите число` };
  }
  return { value: n };
}

/**
 * @param {{
 *   sofa?: number|string,
 *   sofaMode?: 'points'|'calc',
 *   sofaComponents?: object,
 *   stool: number|string,
 *   il6: number|string,
 *   tcda?: number|string|null
 * }} input
 */
export function resolveSofaInput(input = {}) {
  if (input.sofaMode === 'calc' || input.sofaComponents) {
    const out = sofaScore(input.sofaComponents || input);
    if (out.status !== 'OK') {
      return { error: 'Заполните все компоненты шкалы SOFA' };
    }
    return { value: out.total, fromCalc: true, scores: out.scores };
  }
  return parseRequiredNumber(input.sofa, 'SOFA');
}

export function calculate(input = {}) {
  const sofaParsed = resolveSofaInput(input);
  const errors = {};
  if (sofaParsed.error) errors.sofa = sofaParsed.error;
  else if (sofaParsed.value < 0 || sofaParsed.value > 24) {
    errors.sofa = 'SOFA: допустимо 0–24';
  }

  let stoolValue = null;
  if (input.stool === undefined || input.stool === null || input.stool === '') {
    errors.stool = 'Укажите частоту жидкого стула';
  } else {
    const raw = String(input.stool).trim().toLowerCase();
    if (raw === 'lt6' || raw === 'ge6') {
      stoolValue = raw === 'ge6' ? THRESHOLDS.stool : THRESHOLDS.stool - 1;
    } else {
      const stoolParsed = parseRequiredNumber(input.stool, 'частоту жидкого стула');
      if (stoolParsed.error) errors.stool = stoolParsed.error;
      else if (stoolParsed.value < 0 || stoolParsed.value > 50) {
        errors.stool = 'Частота стула: допустимо 0–50';
      } else {
        stoolValue = stoolParsed.value;
      }
    }
  }

  let il6Value = null;
  if (input.il6 === undefined || input.il6 === null || input.il6 === '') {
    errors.il6 = 'Укажите концентрацию IL-6';
  } else {
    const rawIl6 = String(input.il6).trim().toLowerCase();
    if (rawIl6 === 'lt43' || rawIl6 === 'ge43') {
      il6Value = rawIl6 === 'ge43' ? THRESHOLDS.il6 : THRESHOLDS.il6 - 0.01;
    } else {
      const il6Parsed = parseRequiredNumber(input.il6, 'IL-6');
      if (il6Parsed.error) errors.il6 = il6Parsed.error;
      else if (il6Parsed.value < 0) errors.il6 = 'IL-6 не может быть отрицательным';
      else il6Value = il6Parsed.value;
    }
  }

  let tcdaValue = null;
  if (input.tcda !== undefined && input.tcda !== null && input.tcda !== '') {
    const tcdaParsed = resolveTcdaValue(input.tcda);
    if (tcdaParsed.error) errors.tcda = tcdaParsed.error;
    else tcdaValue = tcdaParsed.value;
  }

  if (Object.keys(errors).length) {
    return { status: 'ERROR', errors, p: null };
  }

  const a = toBinaryA(sofaParsed.value);
  const b = toBinaryB(stoolValue);
  const c = toBinaryC(il6Value);
  const z = computeZ(a, b, c);
  const p = computeP(z);
  const primary = interpretPrimary(p);

  let tcdaInfo = null;
  let category = primary.category;
  let interpretation = primary.interpretation;

  if (primary.needTcda && tcdaValue != null) {
    tcdaInfo = interpretTcda(tcdaValue);
    category = tcdaInfo.category;
    interpretation = `${primary.interpretation} ${tcdaInfo.interpretation}`;
  }

  return {
    status: 'OK',
    a,
    b,
    c,
    z: Math.round(z * 1e6) / 1e6,
    p: Math.round(p * 1e6) / 1e6,
    pPercent: Math.round(p * 1000) / 10,
    riskGroup: primary.riskGroup,
    needTcda: primary.needTcda,
    tcdaGroup: tcdaInfo ? tcdaInfo.tcdaGroup : null,
    category,
    interpretation,
    tcdaInterpretation: tcdaInfo ? tcdaInfo.interpretation : null,
    sofa: sofaParsed.value,
    stool: stoolValue,
    il6: il6Value,
    tcda: tcdaValue,
  };
}
