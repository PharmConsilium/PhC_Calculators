/**
 * vitamin-d — статус 25(OH)D и ориентиры назначения витамина D (детское население)
 * Source: КП «Диагностика и лечение несовершенного остеогенеза (детское население)»,
 * приложения 1, 5, 6 (НПИП РБ, 20.09.2022, 8/38700).
 *
 * Целевой уровень 25(OH)D: 30–50 нг/мл.
 */

/** @typedef {'deficiency'|'suboptimal'|'adequate'|'high'|'threatening'|'toxic'} VitDStatusId */

/**
 * @typedef {object} VitDStatus
 * @property {VitDStatusId} id
 * @property {string} label
 * @property {string} interpretation
 * @property {string} recommendation
 * @property {string} range
 * @property {'danger'|'warn'|'ok'|'caution'|'critical'} tone
 */

/**
 * @typedef {object} VitDAgeDose
 * @property {string} ageBand
 * @property {string} doseIu
 * @property {string} doseNote
 * @property {number} calciumMg
 * @property {string} physiologicVitD
 */

/** @type {Record<VitDStatusId, VitDStatus>} */
export const STATUS_BY_ID = {
  deficiency: {
    id: 'deficiency',
    label: 'Дефицит витамина D',
    interpretation: 'Дефицит витамина D',
    recommendation: 'Требует медикаментозного лечения',
    range: '< 20 нг/мл',
    tone: 'danger',
  },
  suboptimal: {
    id: 'suboptimal',
    label: 'Субоптимальный статус обеспеченности',
    interpretation: 'Субоптимальный статус обеспеченности',
    recommendation: 'Требует умеренного повышения суточной дозы витамина D',
    range: '20 – 30 нг/мл',
    tone: 'warn',
  },
  adequate: {
    id: 'adequate',
    label: 'Адекватный статус обеспеченности',
    interpretation: 'Адекватный статус обеспеченности',
    recommendation: 'Требует поддержания применяемой схемы и дозы витамина D',
    range: '30 – 50 нг/мл',
    tone: 'ok',
  },
  high: {
    id: 'high',
    label: 'Высокий уровень поступления витамина D',
    interpretation: 'Высокий уровень поступления витамина D',
    recommendation:
      'Требует поддержания принимаемой дозы витамина D (при более низких концентрациях) или умеренного снижения дозы (при более высоких концентрациях)',
    range: '50 – 100 нг/мл',
    tone: 'caution',
  },
  threatening: {
    id: 'threatening',
    label: 'Угрожающий для общих показателей здоровья уровень',
    interpretation: 'Угрожающий для общих показателей здоровья уровень',
    recommendation:
      'Требует снижения/прекращения приема витамина D до момента достижения целевых концентраций 25(OH)D',
    range: '> 100 нг/мл',
    tone: 'critical',
  },
  toxic: {
    id: 'toxic',
    label: 'Токсичная концентрация',
    interpretation: 'Токсичная концентрация',
    recommendation:
      'Требует прекращения приема витамина D до момента достижения целевых концентраций 25(OH)D; могут потребоваться специальные медицинские вмешательства для лечения токсических эффектов',
    range: '> 200 нг/мл',
    tone: 'critical',
  },
};

/**
 * Границы по приложению 1 (нг/мл):
 * <20; 20–<30; 30–50; >50–100; >100–200; >200.
 * При 50 нг/мл — верх целевого диапазона (адекватный статус).
 *
 * @param {number} ohdNgMl
 * @returns {VitDStatus}
 */
export function statusFromOhd(ohdNgMl) {
  if (ohdNgMl < 20) return STATUS_BY_ID.deficiency;
  if (ohdNgMl < 30) return STATUS_BY_ID.suboptimal;
  if (ohdNgMl <= 50) return STATUS_BY_ID.adequate;
  if (ohdNgMl <= 100) return STATUS_BY_ID.high;
  if (ohdNgMl <= 200) return STATUS_BY_ID.threatening;
  return STATUS_BY_ID.toxic;
}

/**
 * Возраст в годах → месяцы (для порогов приложения 6).
 * @param {number} ageYears
 */
function ageToMonths(ageYears) {
  return ageYears * 12;
}

/**
 * Физиологическая потребность (прил. 5) и рекомендуемый приём (прил. 6).
 * Протокол — детское население (0–18 лет).
 *
 * @param {number} ageYears
 * @returns {VitDAgeDose | null}
 */
export function doseByAge(ageYears) {
  if (!Number.isFinite(ageYears) || ageYears < 0 || ageYears > 18) {
    return null;
  }

  const months = ageToMonths(ageYears);
  const physiologicVitD = '10 мкг (400 МЕ)/сут';
  const doseNote1to18 =
    'Рекомендуемая доза 600–1000 МЕ/сут в зависимости от массы тела; с сентября по апрель или круглогодично, если достаточный кожный синтез витамина D летом не достигается.';

  if (months < 3) {
    return {
      ageBand: '0–3 месяца',
      doseIu: '400 МЕ/сут',
      doseNote:
        'Витамин D следует назначать с первых дней жизни независимо от вида вскармливания (грудное или искусственное). До 6 месяцев — 400 МЕ/сут.',
      calciumMg: 400,
      physiologicVitD,
    };
  }
  if (months < 6) {
    return {
      ageBand: '4–6 месяцев',
      doseIu: '400 МЕ/сут',
      doseNote:
        'Витамин D следует назначать с первых дней жизни независимо от вида вскармливания (грудное или искусственное). До 6 месяцев — 400 МЕ/сут.',
      calciumMg: 500,
      physiologicVitD,
    };
  }
  if (months < 12) {
    return {
      ageBand: '6–12 месяцев',
      doseIu: '400–600 МЕ/сут',
      doseNote:
        'С 6 до 12 месяцев — 400–600 МЕ/сут в зависимости от суточного поступления витамина D с пищей. Назначают с первых дней жизни независимо от вида вскармливания.',
      calciumMg: 600,
      physiologicVitD,
    };
  }
  if (ageYears < 4) {
    return {
      ageBand: '1–3 года',
      doseIu: '600–1000 МЕ/сут',
      doseNote: doseNote1to18,
      calciumMg: 800,
      physiologicVitD,
    };
  }
  if (ageYears < 7) {
    return {
      ageBand: '4–6 лет',
      doseIu: '600–1000 МЕ/сут',
      doseNote: doseNote1to18,
      calciumMg: 900,
      physiologicVitD,
    };
  }
  if (ageYears < 11) {
    return {
      ageBand: '7–10 лет',
      doseIu: '600–1000 МЕ/сут',
      doseNote: doseNote1to18,
      calciumMg: 1100,
      physiologicVitD,
    };
  }
  return {
    ageBand: ageYears < 14 ? '11–13 лет' : '14–17 лет',
    doseIu: '600–1000 МЕ/сут',
    doseNote: doseNote1to18,
    calciumMg: 1200,
    physiologicVitD,
  };
}

/**
 * @param {{ ohdNgMl?: number | null, ageYears?: number | null, ageValue?: number | null, ageUnit?: 'years' | 'months' | string | null }} input
 */
export function calculate(input) {
  let ohdNgMl = null;
  if (input.ohdNgMl != null && input.ohdNgMl !== '') {
    const o = Number(input.ohdNgMl);
    if (!Number.isFinite(o) || o < 0 || o > 500) {
      throw new Error('Invalid ohdNgMl');
    }
    ohdNgMl = o;
  }

  let ageYears = null;
  if (input.ageYears != null && input.ageYears !== '') {
    const a = Number(input.ageYears);
    if (!Number.isFinite(a) || a < 0 || a > 18) {
      throw new Error('Invalid ageYears');
    }
    ageYears = a;
  } else if (input.ageValue != null && input.ageValue !== '') {
    const raw = Number(input.ageValue);
    if (!Number.isFinite(raw) || raw < 0) {
      throw new Error('Invalid ageValue');
    }
    ageYears = input.ageUnit === 'months' ? raw / 12 : raw;
    if (ageYears > 18) {
      throw new Error('Invalid ageYears');
    }
  }

  if (ohdNgMl == null && ageYears == null) {
    throw new Error('Provide ohdNgMl and/or age');
  }

  const status = ohdNgMl != null ? statusFromOhd(ohdNgMl) : null;
  const ageDose = ageYears != null ? doseByAge(ageYears) : null;

  return {
    value: status ? status.label : ageDose ? ageDose.doseIu : '—',
    ohdNgMl,
    ageYears,
    statusId: status ? status.id : null,
    label: status ? status.label : null,
    interpretation: status ? status.interpretation : null,
    recommendation: status ? status.recommendation : null,
    range: status ? status.range : null,
    tone: status ? status.tone : 'ok',
    targetRange: '30–50 нг/мл',
    ageDose,
    ageOutOfProtocol: false,
  };
}
