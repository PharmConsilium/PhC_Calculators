/**
 * vitamin-d-dose — насыщающая доза витамина D у взрослых.
 *
 * Режим «РАЭ»: Клинические рекомендации «Дефицит витамина D» (Российская ассоциация
 * эндокринологов, 2021), табл. 5:
 *   дефицит (<20 нг/мл) — суммарная насыщающая доза 400 000 МЕ;
 *   недостаточность (20–<30 нг/мл) — 200 000 МЕ;
 *   поддержание уровня ≥30 нг/мл — 1000–2000 МЕ/сут или 6000–14 000 МЕ 1 раз в неделю.
 *
 * Режим «individual»: van Groningen L. et al. Cholecalciferol loading dose guideline for
 * vitamin D-deficient adults. Eur J Endocrinol. 2010;162(4):805–811:
 *   доза (МЕ) = 40 × (целевой − текущий уровень, нмоль/л) × масса тела, кг.
 *   Цель в исследовании — 75 нмоль/л (30 нг/мл); формула рассчитана только на насыщающую
 *   (нагрузочную) дозу; не валидирована при возрасте <18 лет, массе тела >125 кг и ИМТ >40.
 */

export const NG_ML_TO_NMOL_L = 2.5;
export const VAN_GRONINGEN_TARGET_NMOL_L = 75;
export const VAN_GRONINGEN_PORTION_IU = 25000;
export const COMPARISON_DIVERGENCE_THRESHOLD = 0.2;

/** @typedef {'severe'|'deficiency'|'insufficiency'|'target'|'adequate'|'high'} VitDStatusId */

export const STATUS = {
  severe: {
    id: 'severe',
    label: 'Выраженный дефицит витамина D',
    range: '< 10 нг/мл, < 25 нмоль/л',
    tone: 'danger',
    correction: 'deficiency',
  },
  deficiency: {
    id: 'deficiency',
    label: 'Дефицит витамина D',
    range: '< 20 нг/мл, < 50 нмоль/л',
    tone: 'danger',
    correction: 'deficiency',
  },
  insufficiency: {
    id: 'insufficiency',
    label: 'Недостаточность витамина D',
    range: '20–<30 нг/мл, 50–<75 нмоль/л',
    tone: 'warn',
    correction: 'insufficiency',
  },
  target: {
    id: 'target',
    label: 'Целевой уровень витамина D',
    range: '30–60 нг/мл, 75–150 нмоль/л',
    tone: 'ok',
    correction: null,
  },
  adequate: {
    id: 'adequate',
    label: 'Адекватный уровень витамина D',
    range: '60–100 нг/мл, 150–250 нмоль/л',
    tone: 'ok',
    correction: null,
  },
  high: {
    id: 'high',
    label: 'Возможное токсическое действие витамина D',
    range: '> 100 нг/мл, > 250 нмоль/л',
    tone: 'critical',
    correction: null,
  },
};

const RAE_PLANS = {
  deficiency: {
    totalIu: 400000,
    label: '400 000 МЕ',
    riskRangeLabel: '800 000–1 200 000 МЕ',
    schemes: [
      { dose: '6000–8000 МЕ', course: 'Ежедневно, 8 недель, внутрь' },
      { dose: '50 000 МЕ', course: 'Еженедельно, 8 недель, внутрь' },
      { dose: '200 000 МЕ', course: 'Ежемесячно, 2 месяца, внутрь' },
      { dose: '150 000 МЕ', course: 'Ежемесячно, 3 месяца, внутрь' },
    ],
    riskSchemes: [
      { dose: '12 000–24 000 МЕ', course: 'Ежедневно, 8 недель, внутрь' },
      { dose: '100 000–150 000 МЕ', course: 'Еженедельно, 8 недель, внутрь' },
      { dose: '400 000–600 000 МЕ', course: 'Ежемесячно, 2 месяца, внутрь' },
      { dose: '300 000–450 000 МЕ', course: 'Ежемесячно, 3 месяца, внутрь' },
    ],
  },
  insufficiency: {
    totalIu: 200000,
    label: '200 000 МЕ',
    riskRangeLabel: '400 000–600 000 МЕ',
    schemes: [
      { dose: '6000–8000 МЕ', course: 'Ежедневно, 4 недели, внутрь' },
      { dose: '50 000 МЕ', course: 'Еженедельно, 4 недели, внутрь' },
      { dose: '200 000 МЕ', course: 'Однократно, внутрь' },
      { dose: '150 000 МЕ', course: 'Однократно, внутрь' },
    ],
    riskSchemes: [
      { dose: '12 000–24 000 МЕ', course: 'Ежедневно, 4 недели, внутрь' },
      { dose: '100 000–150 000 МЕ', course: 'Еженедельно, 4 недели, внутрь' },
      { dose: '400 000–600 000 МЕ', course: 'Однократно, внутрь' },
      { dose: '300 000–450 000 МЕ', course: 'Однократно, внутрь' },
    ],
  },
};

const MAINTENANCE_STANDARD = {
  daily: '1000–2000 МЕ/сут',
  weekly: '6000–14 000 МЕ 1 раз в неделю',
  schemes: [
    { course: 'Ежедневно', dose: '1000–2000 МЕ' },
    { course: '1 раз в неделю', dose: '6000–14 000 МЕ' },
  ],
};

const MAINTENANCE_RISK = {
  daily: 'не менее 3000–6000 МЕ/сут',
  weekly: null,
  schemes: [
    { course: 'Ежедневно', dose: 'не менее 3000–6000 МЕ' },
  ],
};

const RAE_CONTROL =
  'Контроль 25(OH)D после курса — не ранее 3 дней после последнего приёма лечебной дозы; срок контроля определяет врач.';

function parseNum(value) {
  if (value == null || value === '') return null;
  const n = Number(String(value).replace(',', '.'));
  return Number.isFinite(n) ? n : NaN;
}

/** Округление до 1 знака (для коэффициентов сравнения). */
function round1(n) {
  return Math.round(n * 10) / 10;
}

/**
 * Статус по 25(OH)D (классификация РАЭ, 2021, табл. 3).
 * @param {number} ohdNgMl
 */
export function statusFromOhd(ohdNgMl) {
  if (ohdNgMl < 10) return STATUS.severe;
  if (ohdNgMl < 20) return STATUS.deficiency;
  if (ohdNgMl < 30) return STATUS.insufficiency;
  if (ohdNgMl <= 60) return STATUS.target;
  if (ohdNgMl <= 100) return STATUS.adequate;
  return STATUS.high;
}

/**
 * Насыщающая доза и схемы по РАЭ (2021), табл. 5.
 * @param {typeof STATUS[VitDStatusId]} status
 * @param {boolean} risk — ожирение, мальабсорбция, препараты, нарушающие метаболизм витамина D
 */
export function buildRaePlan(status, risk) {
  const base = {
    statusId: status.id,
    statusLabel: status.label,
    statusRange: status.range,
    tone: status.tone,
    risk: Boolean(risk),
  };

  if (!status.correction) {
    const isHigh = status.id === 'high';
    return {
      ...base,
      correctionId: null,
      saturatingDoseIu: 0,
      saturatingDoseLabel: 'не требуется',
      schemes: [],
      maintenance: isHigh ? null : MAINTENANCE_STANDARD,
      note: isHigh
        ? 'Уровень 25(OH)D > 100 нг/мл: приём витамина D следует приостановить и оценить состояние вместе с врачом; насыщающая доза не требуется.'
        : 'Насыщающая доза не требуется: уровень 25(OH)D в целевом или адекватном диапазоне. Показана поддерживающая доза.',
      control: isHigh
        ? 'Контроль 25(OH)D и кальция — по назначению врача.'
        : RAE_CONTROL,
    };
  }

  const plan = RAE_PLANS[status.correction];
  return {
    ...base,
    correctionId: status.correction,
    saturatingDoseIu: risk ? null : plan.totalIu,
    saturatingDoseLabel: risk ? plan.riskRangeLabel : plan.label,
    schemes: (risk ? plan.riskSchemes : plan.schemes).map((s) => ({ ...s })),
    maintenance: risk ? MAINTENANCE_RISK : MAINTENANCE_STANDARD,
    note: risk
      ? 'При ожирении, мальабсорбции или приёме препаратов, нарушающих метаболизм витамина D, рекомендуется приём более высоких доз колекальциферола в 2–3 раза выше стандартных.'
      : 'Выбор схемы производится индивидуально, с учётом предпочтений пациента и приверженности лечению.',
    control: RAE_CONTROL,
  };
}

/**
 * Индивидуальный насыщающий расчёт по van Groningen et al. (2010).
 * Доза (МЕ) = 40 × (целевой − текущий, нмоль/л) × масса тела, кг.
 *
 * @param {{ ohdNmolL: number, targetNmolL?: number, weightKg: number }} input
 */
export function vanGroningenDose(input) {
  const ohdNmolL = Number(input.ohdNmolL);
  const targetNmolL = input.targetNmolL == null ? VAN_GRONINGEN_TARGET_NMOL_L : Number(input.targetNmolL);
  const weightKg = Number(input.weightKg);

  if (!Number.isFinite(ohdNmolL) || ohdNmolL < 0) throw new Error('Invalid ohdNmolL');
  if (!Number.isFinite(targetNmolL) || targetNmolL <= 0) throw new Error('Invalid targetNmolL');
  if (!Number.isFinite(weightKg) || weightKg <= 0 || weightKg > 300) throw new Error('Invalid weightKg');

  const deltaNmolL = targetNmolL - ohdNmolL;
  const totalDoseIu = deltaNmolL > 0 ? Math.round(40 * deltaNmolL * weightKg) : 0;
  const exactPortions = totalDoseIu / VAN_GRONINGEN_PORTION_IU;
  const portionCount = totalDoseIu > 0 ? Math.round(exactPortions) : 0;

  return {
    ohdNmolL,
    ohdNgMl: ohdNmolL / NG_ML_TO_NMOL_L,
    targetNmolL,
    targetNgMl: targetNmolL / NG_ML_TO_NMOL_L,
    deltaNmolL,
    weightKg,
    totalDoseIu,
    portionIu: VAN_GRONINGEN_PORTION_IU,
    exactPortions,
    portionCount,
    targetExtrapolated: targetNmolL > VAN_GRONINGEN_TARGET_NMOL_L + 1e-9,
    weightAboveValidated: weightKg > 125,
    currentAboveValidated: ohdNmolL > 50 + 1e-9,
  };
}

export function formatIu(n) {
  return String(Math.round(Number(n))).replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + ' МЕ';
}

/**
 * @param {{
 *   ohd?: number | string,
 *   unit?: 'ng/ml' | 'nmol/l',
 *   mode?: 'rae' | 'individual',
 *   weightKg?: number | string | null,
 *   target?: number | string | null,
 *   targetUnit?: 'ng/ml' | 'nmol/l',
 *   risk?: boolean,
 * }} input
 */
export function calculate(input) {
  const mode = input.mode === 'individual' ? 'individual' : 'rae';

  const ohdRaw = parseNum(input.ohd);
  if (ohdRaw === null || Number.isNaN(ohdRaw) || ohdRaw < 0) {
    throw new Error('Provide a valid current 25(OH)D level');
  }
  const unit = input.unit === 'nmol/l' ? 'nmol/l' : 'ng/ml';
  const ohdNgMl = unit === 'nmol/l' ? ohdRaw / NG_ML_TO_NMOL_L : ohdRaw;
  if (ohdNgMl > 400) throw new Error('Invalid ohd');
  const ohdNmolL = ohdNgMl * NG_ML_TO_NMOL_L;

  const status = statusFromOhd(ohdNgMl);
  const risk = Boolean(input.risk);
  const rae = buildRaePlan(status, risk);

  let weightKg = null;
  if (input.weightKg != null && input.weightKg !== '') {
    const w = parseNum(input.weightKg);
    if (w === null || Number.isNaN(w) || w <= 0 || w > 300) {
      throw new Error('Invalid weightKg');
    }
    weightKg = w;
  }
  if (mode === 'individual' && weightKg == null) {
    throw new Error('Provide weightKg for individual calculation');
  }

  let targetNmolL = VAN_GRONINGEN_TARGET_NMOL_L;
  if (input.target != null && input.target !== '') {
    const t = parseNum(input.target);
    if (t === null || Number.isNaN(t) || t <= 0) throw new Error('Invalid target');
    const targetUnit = input.targetUnit === 'nmol/l' ? 'nmol/l' : 'ng/ml';
    targetNmolL = targetUnit === 'nmol/l' ? t : t * NG_ML_TO_NMOL_L;
    if (targetNmolL > 1250) throw new Error('Invalid target');
  }

  let vg = null;
  if (weightKg != null) {
    vg = vanGroningenDose({ ohdNmolL, targetNmolL, weightKg });
  }

  let comparison = null;
  if (vg && rae.saturatingDoseIu != null && rae.saturatingDoseIu > 0 && !risk && vg.totalDoseIu > 0) {
    const raeDose = rae.saturatingDoseIu;
    const vgDose = vg.totalDoseIu;
    const diff = Math.abs(raeDose - vgDose);
    const maxDose = Math.max(raeDose, vgDose);
    const minDose = Math.min(raeDose, vgDose);
    comparison = {
      raeDoseIu: raeDose,
      vanGroningenDoseIu: vgDose,
      deltaIu: diff,
      ratio: round1(maxDose / minDose),
      diverges: diff / maxDose >= COMPARISON_DIVERGENCE_THRESHOLD,
    };
  }

  let value;
  let primaryLabel;
  if (mode === 'individual') {
    primaryLabel = 'Насыщающая доза (индивидуальный расчёт)';
    value = vg.totalDoseIu > 0 ? formatIu(vg.totalDoseIu) : 'Не требуется';
  } else {
    primaryLabel = 'Суммарная насыщающая доза (РАЭ, 2021)';
    value = rae.correctionId ? rae.saturatingDoseLabel : 'Не требуется';
  }

  const warnings = [];
  if (status.id === 'high') {
    warnings.push(
      'Уровень 25(OH)D > 100 нг/мл — возможное токсическое действие витамина D: приём витамина D следует приостановить и обсудить с врачом.'
    );
  }
  if (mode === 'individual' && vg) {
    if (vg.targetExtrapolated) {
      warnings.push(
        'Целевой уровень выше 75 нмоль/л (30 нг/мл): формула для такой цели не проверялась, результат — экстраполяция.'
      );
    }
    if (vg.currentAboveValidated && vg.totalDoseIu > 0) {
      warnings.push(
        'В исследовании van Groningen (2010) формулу проверяли только на пациентах с исходным уровнем ниже 20 нг/мл (50 нмоль/л); при более высоком уровне формула не валидирована — результат ориентировочный.'
      );
    }
    if (vg.weightAboveValidated) {
      warnings.push('Масса тела > 125 кг: формула для таких пациентов не валидирована.');
    }
  }

  return {
    mode,
    ohd: ohdRaw,
    unit,
    ohdNgMl,
    ohdNmolL,
    statusId: status.id,
    statusLabel: status.label,
    statusRange: status.range,
    tone: status.tone,
    rae,
    vanGroningen: vg,
    comparison,
    value,
    primaryLabel,
    warnings,
    // Плоские поля для эталонных кейсов
    raeSaturatingDoseIu: rae.saturatingDoseIu,
    raeSaturatingDoseLabel: rae.saturatingDoseLabel,
    raeSchemeCount: rae.schemes.length,
    maintenanceDaily: rae.maintenance ? rae.maintenance.daily : null,
    vanGroningenDoseIu: vg ? vg.totalDoseIu : null,
    vanGroningenPortionCount: vg ? vg.portionCount : null,
    vanGroningenTargetExtrapolated: vg ? vg.targetExtrapolated : null,
    comparisonDiverges: comparison ? comparison.diverges : null,
    comparisonRatio: comparison ? comparison.ratio : null,
  };
}
