/**
 * SOFA, SOFA-2 и qSOFA — динамическая оценка органной недостаточности
 * (Vincent et al.; Seymour et al. SOFA-2, JAMA 2025; Sepsis-3; MSD).
 */

import { CRITERIA as GCS_CRITERIA, glasgowComaScore } from '../glasgow-coma/calc.js';

export { GCS_CRITERIA };

export const MODES = {
  sofa: 'SOFA',
  sofa2: 'SOFA-2',
  qsofa: 'qSOFA',
};

export const SOFA_MAX = 24;

export const CARDIOVASCULAR_OPTIONS = [
  { id: 0, label: 'Гипотензия отсутствует', points: 0 },
  { id: 1, label: 'Среднее артериальное давление < 70 мм рт. ст.', points: 1 },
  {
    id: 2,
    label: 'Дофамин ≤ 5 мкг/кг/мин или любая доза добутамина',
    points: 2,
  },
  {
    id: 3,
    label:
      'Дофамин > 5 мкг/кг/мин, адреналин ≤ 0,1 мкг/кг/мин или норадреналин ≤ 0,1 мкг/кг/мин',
    points: 3,
  },
  {
    id: 4,
    label:
      'Дофамин > 15 мкг/кг/мин или адреналин > 0,1 мкг/кг/мин или норадреналин > 0,1 мкг/кг/мин',
    points: 4,
  },
];

/** Почечный компонент SOFA: креатинин и/или суточный диурез (худшее значение). */
export const RENAL_OPTIONS = [
  {
    id: 0,
    label: '< 1,2 мг/дл (< 110 мкмоль/л)',
    points: 0,
  },
  {
    id: 1,
    label: '1,2–1,9 мг/дл (110–170 мкмоль/л)',
    points: 1,
  },
  {
    id: 2,
    label: '2,0–3,4 мг/дл (171–299 мкмоль/л)',
    points: 2,
  },
  {
    id: 3,
    label: '3,5–4,9 мг/дл (300–440 мкмоль/л) или диурез < 500 мл/сут',
    points: 3,
  },
  {
    id: 4,
    label: '≥ 5,0 мг/дл (> 440 мкмоль/л) или диурез < 200 мл/сут',
    points: 4,
  },
];

/** SOFA-2 (Seymour et al., JAMA 2025) — варианты баллов по 6 системам. */
export const SOFA2_SYSTEMS = [
  {
    id: 'brain',
    label: 'ЦНС (ШКГ)',
    options: [
      {
        points: 0,
        label: 'ШКГ 15 (или жест «большой палец вверх», сжатие кулака, моргание)',
      },
      {
        points: 1,
        label:
          'ШКГ 13–14 (или локализация боли) или необходимость лечения делирия',
      },
      {
        points: 2,
        label: 'ШКГ 9–12 (или отдергивание от боли)',
      },
      {
        points: 3,
        label: 'ШКГ 6–8 (или сгибание на боль)',
      },
      {
        points: 4,
        label:
          'ШКГ 3–5 (или разгибание на боль, отсутствие реакции, генерализованный миоклонус)',
      },
    ],
  },
  {
    id: 'respiration',
    label: 'Дыхательная система (PaO₂/FiO₂)',
    options: [
      {
        points: 0,
        label: 'PaO₂/FiO₂ > 300 мм рт. ст. (> 40 кПа)',
      },
      {
        points: 1,
        label: 'PaO₂/FiO₂ ≤ 300 мм рт. ст. (≤ 40 кПа)',
      },
      {
        points: 2,
        label: 'PaO₂/FiO₂ ≤ 225 мм рт. ст. (≤ 30 кПа)',
      },
      {
        points: 3,
        label:
          'PaO₂/FiO₂ ≤ 150 мм рт. ст. (≤ 20 кПа) и респираторная поддержка',
      },
      {
        points: 4,
        label:
          'PaO₂/FiO₂ ≤ 75 мм рт. ст. (≤ 10 кПа) и расширенная респираторная поддержка или ЭКМО',
      },
    ],
  },
  {
    id: 'cardiovascular',
    label: 'Сердечно-сосудистая система',
    options: [
      {
        points: 0,
        label: 'СрАД ≥ 70 мм рт. ст.; без вазопрессоров и инотропов',
      },
      {
        points: 1,
        label: 'СрАД < 70 мм рт. ст.; без вазопрессоров и инотропов',
      },
      {
        points: 2,
        label:
          'Низкая доза: норадреналин + адреналин ≤ 0,2 мкг/кг/мин или любая доза другого вазопрессора/инотропа',
      },
      {
        points: 3,
        label:
          'Средняя доза: норадреналин + адреналин > 0,2–0,4 мкг/кг/мин или низкая доза с любым другим вазопрессором/инотропом',
      },
      {
        points: 4,
        label:
          'Высокая доза: норадреналин + адреналин > 0,4 мкг/кг/мин или средняя доза с другим вазопрессором/инотропом или механическая поддержка кровообращения',
      },
    ],
  },
  {
    id: 'liver',
    label: 'Печень (билирубин)',
    options: [
      {
        points: 0,
        label: 'Билирубин ≤ 1,20 мг/дл (≤ 20,6 мкмоль/л)',
      },
      {
        points: 1,
        label: 'Билирубин ≤ 3,0 мг/дл (≤ 51,3 мкмоль/л)',
      },
      {
        points: 2,
        label: 'Билирубин ≤ 6,0 мг/дл (≤ 102,6 мкмоль/л)',
      },
      {
        points: 3,
        label: 'Билирубин ≤ 12,0 мг/дл (≤ 205 мкмоль/л)',
      },
      {
        points: 4,
        label: 'Билирубин > 12,0 мг/дл (> 205 мкмоль/л)',
      },
    ],
  },
  {
    id: 'kidney',
    label: 'Почки (креатинин / диурез / ЗПТ)',
    options: [
      {
        points: 0,
        label: 'Креатинин ≤ 1,20 мг/дл (≤ 110 мкмоль/л)',
      },
      {
        points: 1,
        label:
          'Креатинин ≤ 2,0 мг/дл (≤ 170 мкмоль/л) или диурез < 0,5 мл/кг/ч в течение 6–12 ч',
      },
      {
        points: 2,
        label:
          'Креатинин ≤ 3,50 мг/дл (≤ 300 мкмоль/л) или диурез < 0,5 мл/кг/ч ≥ 12 ч',
      },
      {
        points: 3,
        label:
          'Креатинин > 3,50 мг/дл (> 300 мкмоль/л) или диурез < 0,3 мл/кг/ч ≥ 24 ч, или анурия (0 мл) ≥ 12 ч',
      },
      {
        points: 4,
        label: 'Проводится ЗПТ или выполняются критерии для ЗПТ',
      },
    ],
  },
  {
    id: 'hemostasis',
    label: 'Гемостаз (тромбоциты)',
    options: [
      {
        points: 0,
        label: 'Тромбоциты > 150 × 10³/мкл',
      },
      {
        points: 1,
        label: 'Тромбоциты ≤ 150 × 10³/мкл',
      },
      {
        points: 2,
        label: 'Тромбоциты ≤ 100 × 10³/мкл',
      },
      {
        points: 3,
        label: 'Тромбоциты ≤ 80 × 10³/мкл',
      },
      {
        points: 4,
        label: 'Тромбоциты ≤ 50 × 10³/мкл',
      },
    ],
  },
];

/** Компактные ячейки таблицы SOFA-2 для блока «Примечание». */
export const SOFA2_MATRIX = [
  {
    system: 'ЦНС (ШКГ)',
    cells: [
      'ШКГ 15 (или жест «большой палец вверх», сжатие кулака, моргание)',
      'ШКГ 13–14 (или локализация боли) или необходимость лечения делирия',
      'ШКГ 9–12 (или отдергивание от боли)',
      'ШКГ 6–8 (или сгибание на боль)',
      'ШКГ 3–5 (или разгибание на боль, отсутствие реакции, генерализованный миоклонус)',
    ],
  },
  {
    system: 'Дыхательная система (PaO₂/FiO₂)',
    cells: [
      '> 300 мм рт. ст. (> 40 кПа)',
      '≤ 300 мм рт. ст. (≤ 40 кПа)',
      '≤ 225 мм рт. ст. (≤ 30 кПа)',
      '≤ 150 мм рт. ст. (≤ 20 кПа) и респираторная поддержка',
      '≤ 75 мм рт. ст. (≤ 10 кПа) и расширенная респираторная поддержка или ЭКМО',
    ],
  },
  {
    system: 'Сердечно-сосудистая система',
    cells: [
      'СрАД ≥ 70 мм рт. ст.; без вазопрессоров/инотропов',
      'СрАД < 70 мм рт. ст.; без вазопрессоров/инотропов',
      'Низкая доза: норадреналин + адреналин ≤ 0,2 мкг/кг/мин или любая доза другого вазопрессора/инотропа',
      'Средняя доза: норадреналин + адреналин > 0,2–0,4 мкг/кг/мин или низкая доза с любым другим вазопрессором/инотропом',
      'Высокая доза: норадреналин + адреналин > 0,4 мкг/кг/мин или средняя доза с другим вазопрессором/инотропом или механическая поддержка кровообращения',
    ],
  },
  {
    system: 'Печень (билирубин)',
    cells: [
      '≤ 1,20 мг/дл (≤ 20,6 мкмоль/л)',
      '≤ 3,0 мг/дл (≤ 51,3 мкмоль/л)',
      '≤ 6,0 мг/дл (≤ 102,6 мкмоль/л)',
      '≤ 12,0 мг/дл (≤ 205 мкмоль/л)',
      '> 12,0 мг/дл (> 205 мкмоль/л)',
    ],
  },
  {
    system: 'Почки (креатинин)',
    cells: [
      '≤ 1,20 мг/дл (≤ 110 мкмоль/л)',
      '≤ 2,0 мг/дл (≤ 170 мкмоль/л) или диурез < 0,5 мл/кг/ч в течение 6–12 ч',
      '≤ 3,50 мг/дл (≤ 300 мкмоль/л) или диурез < 0,5 мл/кг/ч ≥ 12 ч',
      '> 3,50 мг/дл (> 300 мкмоль/л) или диурез < 0,3 мл/кг/ч ≥ 24 ч, или анурия (0 мл) ≥ 12 ч',
      'Проводится ЗПТ или выполняются критерии для ЗПТ',
    ],
  },
  {
    system: 'Гемостаз (тромбоциты)',
    cells: [
      '> 150 × 10³/мкл',
      '≤ 150 × 10³/мкл',
      '≤ 100 × 10³/мкл',
      '≤ 80 × 10³/мкл',
      '≤ 50 × 10³/мкл',
    ],
  },
];

export const SOFA2_FOOTNOTES = [
  'Балл SOFA-2 — сумма максимальных баллов по каждой из 6 систем органов за 24 часа; диапазон 0–24.',
  'При отсутствии данных в 1-е сутки обычно ставят 0 баллов. В последующие сутки используют последнее известное значение.',
  'У седатированного пациента используют последнюю ШКГ до седации. Если она неизвестна — 0 баллов.',
  'Жесты «большой палец вверх», сжатие кулака, знак «мир»/моргание и реакции на боль соответствуют градациям ШКГ в таблице.',
  'При медикаментозном лечении делирия (краткосрочном или длительном) начисляют 1 балл даже при ШКГ 15 (см. PADIS).',
  'Отношение SpO₂/FiO₂ используют только при отсутствии PaO₂/FiO₂ и при SpO₂ < 98%. Пороги: 0 — > 300 мм рт. ст.; 1 — ≤ 300; 2 — ≤ 250; 3 — ≤ 200 и респираторная поддержка; 4 — ≤ 120 и респираторная поддержка или ЭКМО.',
  'Расширенная респираторная поддержка: высокопоточная оксигенотерапия через носовые канюли, CPAP, BiPAP, неинвазивная вентиляция, инвазивная ИВЛ или длительная домашняя вентиляция. Для 3–4 баллов она необходима наряду с соответствующим PaO₂/FiO₂ (или SpO₂/FiO₂). Кратковременные изменения (< 1 ч, например после санации) не учитывают.',
  'Без расширенной респираторной поддержки максимум 2 балла, кроме случаев, когда поддержка недоступна или противопоказана из‑за ограничения объёма помощи — тогда тяжесть оценивают только по PaO₂/FiO₂ или SpO₂/FiO₂.',
  'ЭКМО (вено-венозная или вено-артериальная) учитывают в дыхательном и/или сердечно-сосудистом компоненте по показаниям.',
  'Вазопрессоры и инотропы учитывают только при непрерывной внутривенной инфузии ≥ 1 часа.',
  'Дозу норадреналина считают по основанию (base), а не по соли; при расчёте суммируют норадреналин и адреналин.',
  'Если дофамин — единственный вазопрессор: 2 балла при ≤ 20 мкг/кг/мин; 3 — > 20 до ≤ 40; 4 — > 40 мкг/кг/мин (эквивалентность норадреналину).',
  'Если вазопрессоры недоступны или противопоказаны из‑за ограничения объёма помощи, используют СрАД: ≥ 70 — 0; 60–69 — 1; 50–59 — 2; 40–49 — 3; < 40 мм рт. ст. — 4.',
  'Механическая поддержка кровообращения: вено-артериальная ЭКМО, внутриаортальная баллонная контрапульсация, ЛЖ-устройства и микроаксиальные насосы.',
  'Не учитывают ЗПТ, проводимую исключительно по неренальным показаниям (удаление токсинов, цитокинов и т. п.).',
  'Если ЗПТ не проводится (ограничение помощи, недоступность аппарата, отсрочка), ставят 4 балла при выполнении критериев ЗПТ: креатинин > 1,2 мг/дл (> 110 мкмоль/л) или олигурия < 0,3 мл/кг/ч > 6 ч и хотя бы один из признаков — калий ≥ 6,0 ммоль/л или метаболический ацидоз (pH ≤ 7,20 и HCO₃⁻ ≤ 12 ммоль/л).',
  'При интермиттирующей ЗПТ учитывают день процедуры и связанные с ней показатели по правилам учёта органной поддержки.',
];

export const SOFA2_ABBREVIATIONS =
  'ШКГ — шкала комы Глазго; СрАД — среднее артериальное давление; PaO₂ — парциальное давление кислорода в артериальной крови; FiO₂ — фракция кислорода во вдыхаемой смеси; SpO₂ — сатурация кислорода; ЗПТ — заместительная почечная терапия; ЭКМО — экстракорпоральная мембранная оксигенация.';

export const SOFA_NOTES_TABLE = [
  {
    system: 'Дыхание (PaO₂/FiO₂)',
    rows: '> 400: 0; ≤ 400: 1; ≤ 300: 2; ≤ 200 при ИВЛ: 3; ≤ 100 при ИВЛ: 4',
  },
  {
    system: 'Тромбоциты (×10³/мкл)',
    rows: '≥ 150: 0; < 150: 1; < 100: 2; < 50: 3; < 20: 4',
  },
  {
    system: 'Билирубин (мг/дл)',
    rows: '< 1,2: 0; 1,2–1,9: 1; 2,0–5,9: 2; 6,0–11,9: 3; ≥ 12: 4',
  },
  {
    system: 'Сердечно-сосудистая система',
    rows: 'См. варианты ввода (0–4 балла)',
  },
  {
    system: 'GCS',
    rows: '15: 0; 13–14: 1; 10–12: 2; 6–9: 3; < 6: 4',
  },
  {
    system: 'Почки (креатинин или диурез)',
    rows: 'Креатинин < 1,2: 0; 1,2–1,9: 1; 2,0–3,4: 2; 3,5–4,9: 3; ≥ 5: 4; диурез < 500 мл/сут: 3; < 200 мл/сут: 4',
  },
];

export const FIELD_LIMITS = {
  pao2: { min: 20, max: 700 },
  fio2: { min: 21, max: 100 },
  platelets: { min: 1, max: 2000 },
  bilirubin: { min: 0.1, max: 100 },
  gcs: { min: 3, max: 15 },
  creatinine: { min: 0.1, max: 30 },
  urineOutput: { min: 0, max: 10000 },
  sbp: { min: 40, max: 300 },
  rr: { min: 4, max: 80 },
};

export function rangeErrorMessage(min, max) {
  return `Число не в корректном интервале ${min} - ${max}`;
}

function parseNumber(value) {
  if (value === null || value === undefined) return null;
  const s = String(value).trim().replace(',', '.');
  if (!s || !/^\d+(\.\d+)?$/.test(s)) return null;
  const n = Number(s);
  return Number.isFinite(n) ? n : null;
}

function hasValue(value) {
  return String(value ?? '').trim() !== '';
}

export function pao2ToMmHg(value, unit = 'mmhg') {
  return unit === 'kpa' ? value * 7.50062 : value;
}

export function fio2ToFraction(value, unit = 'percent') {
  return unit === 'percent' ? value / 100 : value;
}

export function bilirubinToMgDl(value, unit = 'mgdl') {
  return unit === 'umol' ? value / 17.1 : value;
}

export function creatinineToMgDl(value, unit = 'mgdl') {
  return unit === 'umol' ? value / 88.4 : value;
}

export function sbpToMmHg(value, unit = 'mmhg') {
  return unit === 'kpa' ? value * 7.50062 : value;
}

export function pao2Fio2Ratio(pao2MmHg, fio2Fraction) {
  if (!fio2Fraction) return null;
  return pao2MmHg / fio2Fraction;
}

export function scoreRespiration(ratio, ventilator) {
  if (ratio > 400) return 0;
  if (ratio > 300) return 1;
  if (ratio > 200) return 2;
  if (!ventilator) return 2;
  if (ratio > 100) return 3;
  return 4;
}

export function scoreCoagulation(platelets) {
  if (platelets >= 150) return 0;
  if (platelets >= 100) return 1;
  if (platelets >= 50) return 2;
  if (platelets >= 20) return 3;
  return 4;
}

export function scoreLiver(bilirubinMgDl) {
  if (bilirubinMgDl < 1.2) return 0;
  if (bilirubinMgDl < 2.0) return 1;
  if (bilirubinMgDl < 6.0) return 2;
  if (bilirubinMgDl < 12.0) return 3;
  return 4;
}

export function scoreCns(gcs) {
  if (gcs >= 15) return 0;
  if (gcs >= 13) return 1;
  if (gcs >= 10) return 2;
  if (gcs >= 6) return 3;
  return 4;
}

export function scoreRenalFromCreatinine(creatinineMgDl) {
  if (creatinineMgDl < 1.2) return 0;
  if (creatinineMgDl < 2.0) return 1;
  if (creatinineMgDl < 3.5) return 2;
  if (creatinineMgDl < 5.0) return 3;
  return 4;
}

export function scoreRenalFromUop(mlPerDay) {
  if (mlPerDay >= 500) return 0;
  if (mlPerDay >= 200) return 3;
  return 4;
}

export function scoreRenal(creatinineMgDl, uopMlDay, hasCreatinine, hasUop) {
  if (!hasCreatinine && !hasUop) return null;
  const crScore = hasCreatinine ? scoreRenalFromCreatinine(creatinineMgDl) : 0;
  const uopScore = hasUop ? scoreRenalFromUop(uopMlDay) : 0;
  if (!hasCreatinine) return uopScore;
  if (!hasUop) return crScore;
  return Math.max(crScore, uopScore);
}

export function interpretSofa(total) {
  if (total >= 10) {
    return { category: 'severe', interpretation: 'Тяжёлая органная недостаточность' };
  }
  if (total >= 6) {
    return { category: 'moderate', interpretation: 'Умеренная органная дисфункция' };
  }
  if (total >= 2) {
    return { category: 'mild', interpretation: 'Лёгкая органная дисфункция' };
  }
  return { category: 'minimal', interpretation: 'Минимальная органная дисфункция' };
}

export function interpretQsofa(total) {
  if (total >= 2) {
    return { category: 'high', interpretation: 'Высокий риск' };
  }
  return { category: 'low', interpretation: 'Невысокий риск' };
}

export function resolveGcs(input) {
  const hasComponents =
    input.eye != null && input.eye !== '' &&
    input.motor != null && input.motor !== '' &&
    input.verbal != null && input.verbal !== '';

  if (hasComponents) {
    const out = glasgowComaScore({
      eye: input.eye,
      motor: input.motor,
      verbal: input.verbal,
    });
    if (out.status !== 'OK') return { status: 'INVALID', missing: 'gcs' };
    return { status: 'OK', total: out.total, scores: out.scores };
  }

  const gcs = parseNumber(input.gcs);
  if (gcs == null) return { status: 'INVALID', missing: 'gcs' };
  if (gcs < 3 || gcs > 15) return { status: 'INVALID', missing: 'gcs' };
  return { status: 'OK', total: gcs, scores: null };
}

export function sofaScore(input) {
  const pao2 = parseNumber(input.pao2);
  const fio2 = parseNumber(input.fio2);
  const platelets = parseNumber(input.platelets);
  const bilirubin = parseNumber(input.bilirubin);
  const gcsResolved = resolveGcs(input);
  const creatinine = hasValue(input.creatinine) ? parseNumber(input.creatinine) : null;
  const urineOutput = hasValue(input.urineOutput) ? parseNumber(input.urineOutput) : null;
  const hasRenalPoints = input.renal != null && input.renal !== '';

  if (
    pao2 == null ||
    fio2 == null ||
    platelets == null ||
    bilirubin == null ||
    gcsResolved.status !== 'OK' ||
    input.cardiovascular == null ||
    input.cardiovascular === ''
  ) {
    return { status: 'INVALID' };
  }

  const gcs = gcsResolved.total;

  let renal = null;
  if (hasRenalPoints) {
    renal = Number(input.renal);
    if (!Number.isInteger(renal) || renal < 0 || renal > 4) {
      return { status: 'INVALID', missing: 'renal' };
    }
  } else if (creatinine != null || urineOutput != null) {
    const creatinineMgDl =
      creatinine != null ? creatinineToMgDl(creatinine, input.creatinineUnit || 'mgdl') : null;
    renal = scoreRenal(
      creatinineMgDl,
      urineOutput,
      creatinine != null,
      urineOutput != null
    );
  }

  if (renal == null) {
    return { status: 'INVALID', missing: 'renal' };
  }

  const pao2MmHg = pao2ToMmHg(pao2, input.pao2Unit || 'mmhg');
  const fio2Fraction = fio2ToFraction(fio2, input.fio2Unit || 'percent');
  const ratio = pao2Fio2Ratio(pao2MmHg, fio2Fraction);
  const ventilator = Boolean(input.ventilation);

  const cardiovascular = Number(input.cardiovascular);
  if (!Number.isInteger(cardiovascular) || cardiovascular < 0 || cardiovascular > 4) {
    return { status: 'INVALID', missing: 'cardiovascular' };
  }

  const bilirubinMgDl = bilirubinToMgDl(bilirubin, input.bilirubinUnit || 'mgdl');

  const scores = {
    respiration: scoreRespiration(ratio, ventilator),
    coagulation: scoreCoagulation(platelets),
    liver: scoreLiver(bilirubinMgDl),
    cardiovascular,
    cns: scoreCns(gcs),
    renal,
  };

  const total = Object.values(scores).reduce((sum, pts) => sum + pts, 0);
  const { category, interpretation } = interpretSofa(total);

  return {
    status: 'OK',
    mode: 'sofa',
    total,
    gcs,
    pao2Fio2: Math.round(ratio),
    scores,
    category,
    interpretation,
  };
}

export function qsofaScore(input) {
  const gcsResolved = resolveGcs(input);
  const sbp = parseNumber(input.sbp);
  const rr = parseNumber(input.rr);

  if (gcsResolved.status !== 'OK' || sbp == null || rr == null) {
    return { status: 'INVALID' };
  }

  const gcs = gcsResolved.total;

  const sbpMmHg = sbpToMmHg(sbp, input.sbpUnit || 'mmhg');
  let total = 0;
  const criteria = {};

  if (gcs < 15) {
    total += 1;
    criteria.gcs = true;
  }
  if (sbpMmHg <= 100) {
    total += 1;
    criteria.sbp = true;
  }
  if (rr >= 22) {
    total += 1;
    criteria.rr = true;
  }

  const { category, interpretation } = interpretQsofa(total);

  return {
    status: 'OK',
    mode: 'qsofa',
    total,
    gcs,
    category,
    interpretation,
    criteria,
  };
}

export function sofa2Score(input) {
  const scores = {};
  for (const system of SOFA2_SYSTEMS) {
    const raw = input?.[system.id];
    const points = Number(raw);
    if (!Number.isInteger(points) || points < 0 || points > 4) {
      return { status: 'INVALID', missing: system.id };
    }
    scores[system.id] = points;
  }

  const total = Object.values(scores).reduce((sum, pts) => sum + pts, 0);
  const { category, interpretation } = interpretSofa(total);

  return {
    status: 'OK',
    mode: 'sofa2',
    total,
    scores,
    category,
    interpretation,
  };
}

export function calculate(input) {
  const mode =
    input?.mode === 'qsofa' ? 'qsofa' : input?.mode === 'sofa2' ? 'sofa2' : 'sofa';
  const out =
    mode === 'qsofa'
      ? qsofaScore(input)
      : mode === 'sofa2'
        ? sofa2Score(input)
        : sofaScore(input);
  if (out.status !== 'OK') throw new Error('Заполните все параметры');
  return out;
}
