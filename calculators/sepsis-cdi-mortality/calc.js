/**
 * Прогноз летального исхода при сепсисе и инфекции Clostridioides difficile (ИКД).
 * Бинарная логистическая регрессия по SOFA-2, частоте жидкого стула и IL-6;
 * при P ≥ 0,354 — уточнение по токсину A (TcdA).
 * SOFA-2: либо готовый балл, либо расчёт по компонентам (sofa2Score).
 */

import { sofa2Score } from '../sofa/calc.js';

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
        'P < 0,354. Продолжают лечение сепсиса и ИКД по действующим клиническим протоколам. Ко 2-му этапу метода не переходят.',
      needTcda: false,
    };
  }
  return {
    riskGroup: 'high',
    category: 'high',
    interpretation:
      'P ≥ 0,354. Оценивают эффективность лечения сепсиса и ИКД, адекватность антибактериальной терапии, эффективность контроля источника инфекции и возможные причины прогрессирования органной дисфункции. По результатам определяют необходимость коррекции лечения. Для уточнения прогноза укажите концентрацию TcdA в сыворотке крови.',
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
        'Дополнительный неблагоприятный прогностический признак не выявлен. Продолжают мероприятия, предусмотренные при P ≥ 0,354.',
    };
  }
  return {
    tcdaGroup: 'adverse',
    category: 'critical',
    interpretation:
      'Дополнительный неблагоприятный прогностический признак. В день получения результата дополнительно: 1) оценивают органную дисфункцию по SOFA в динамике (клинический протокол 1); 2) оценивают признаки осложнений ИКД (кишечная непроходимость, токсический мегаколон, перфорация); по показаниям привлекают врача-хирурга (клинический протокол 2); 3) внепланово оценивают эффективность этиотропной терапии ИКД и необходимость её коррекции (клинический протокол 2 и методические рекомендации); 4) повторно оценивают антибактериальную терапию сепсиса, выявляют препараты, способствующие развитию ИКД, и возможность оптимизации лечения (методические рекомендации); 5) определяют необходимость внеплановой консультации врача-инфекциониста и (или) врача-клинического фармаколога (инструкция).',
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
  if (input.sofaMode === 'calc' || input.sofa2 || input.sofaComponents) {
    const out = sofa2Score(input.sofa2 || input.sofaComponents || input);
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
