/**
 * CHA₂DS₂-VA / CHA₂DS₂-VASc — оценка риска инсульта при фибрилляции предсердий.
 * VA — актуализированная версия без учёта пола (Champse et al., Eur Heart J. 2024).
 * VASc — классическая шкала с полом (клинические протоколы / Lip et al.).
 */

export const VERSIONS = {
  va: {
    id: 'va',
    shortName: 'CHA₂DS₂-VA',
    resultLabel: 'Показатель CHA₂DS₂-VA',
  },
  vasc: {
    id: 'vasc',
    shortName: 'CHA₂DS₂-VASc',
    resultLabel: 'Показатель CHA₂DS₂-VASc',
  },
};

/** Актуальная шкала без пола */
export const CRITERIA_VA = [
  {
    id: 'age',
    label: 'Возраст',
    options: [
      { value: 'lt65', label: '<65', points: 0 },
      { value: '65_74', label: '65–74', points: 1 },
      { value: 'ge75', label: '≥75', points: 2 },
    ],
  },
  {
    id: 'heartFailure',
    label: 'Хроническая сердечная недостаточность',
    options: [
      { value: 'no', label: 'Нет', points: 0 },
      { value: 'yes', label: 'Да', points: 1 },
    ],
  },
  {
    id: 'hypertension',
    label: 'Гипертония',
    options: [
      { value: 'no', label: 'Нет', points: 0 },
      { value: 'yes', label: 'Да', points: 1 },
    ],
  },
  {
    id: 'stroke',
    label:
      'Перенесённый ранее инсульт, транзиторная ишемическая атака или артериальная тромбоэмболия',
    options: [
      { value: 'no', label: 'Нет', points: 0 },
      { value: 'yes', label: 'Да', points: 2 },
    ],
  },
  {
    id: 'vascular',
    label: 'Сосудистые заболевания',
    options: [
      { value: 'no', label: 'Нет', points: 0 },
      { value: 'yes', label: 'Да', points: 1 },
    ],
  },
  {
    id: 'diabetes',
    label: 'Сахарный диабет',
    options: [
      { value: 'no', label: 'Нет', points: 0 },
      { value: 'yes', label: 'Да', points: 1 },
    ],
  },
];

/** Классическая CHA₂DS₂-VASc (с полом), формулировки КП МЗ РБ */
export const CRITERIA_VASC = [
  {
    id: 'age',
    label: 'Возраст',
    options: [
      { value: 'lt65', label: '<65', points: 0 },
      { value: '65_74', label: '65–74', points: 1 },
      { value: 'ge75', label: '≥75', points: 2 },
    ],
  },
  {
    id: 'heartFailure',
    label: '«C» Хроническая сердечная недостаточность/дисфункция левого желудочка, ГКМП',
    options: [
      { value: 'no', label: 'Нет', points: 0 },
      { value: 'yes', label: 'Да', points: 1 },
    ],
  },
  {
    id: 'hypertension',
    label: '«H» Артериальная гипертония',
    options: [
      { value: 'no', label: 'Нет', points: 0 },
      { value: 'yes', label: 'Да', points: 1 },
    ],
  },
  {
    id: 'diabetes',
    label: '«D» Диабет',
    options: [
      { value: 'no', label: 'Нет', points: 0 },
      { value: 'yes', label: 'Да', points: 1 },
    ],
  },
  {
    id: 'stroke',
    label:
      '«S» Ишемический инсульт и (или) транзиторная ишемическая атака и (или) системные эмболии в анамнезе',
    options: [
      { value: 'no', label: 'Нет', points: 0 },
      { value: 'yes', label: 'Да', points: 2 },
    ],
  },
  {
    id: 'vascular',
    label:
      '«VASc» Сосудистое заболевание (инфаркт миокарда в анамнезе, атеросклероз периферических артерий нижних конечностей, атеросклеротическая бляшка в аорте, коронарных артериях)',
    options: [
      { value: 'no', label: 'Нет', points: 0 },
      { value: 'yes', label: 'Да', points: 1 },
    ],
  },
  {
    id: 'sex',
    label: 'Женский пол',
    options: [
      { value: 'male', label: 'Мужской', points: 0 },
      { value: 'female', label: 'Женский', points: 1 },
    ],
  },
];

/** @deprecated use CRITERIA_VA — kept for build/scripts that import CRITERIA */
export const CRITERIA = CRITERIA_VA;

const STROKE_RATES_VA = {
  0: '0,5',
  1: '1,5',
  2: '2,9',
  3: '5,1',
  4: '7,3',
  5: '11,2',
  6: '15,5',
  7: '14,7',
  8: '19,5',
};

/** Ориентировочные частоты для CHA₂DS₂-VASc (Lip et al.) */
const STROKE_RATES_VASC = {
  0: '0',
  1: '1,3',
  2: '2,2',
  3: '3,2',
  4: '4,0',
  5: '6,7',
  6: '9,8',
  7: '9,6',
  8: '12,5',
  9: '15,2',
};

export function criteriaForVersion(version) {
  return version === 'vasc' ? CRITERIA_VASC : CRITERIA_VA;
}

export function normalizeVersion(version) {
  return version === 'vasc' ? 'vasc' : 'va';
}

export function formatPoints(points) {
  if (points === 0) return '0';
  return `+${points}`;
}

export function scoreWord(total) {
  const abs = Math.abs(total);
  const mod10 = abs % 10;
  const mod100 = abs % 100;
  if (mod100 >= 11 && mod100 <= 14) return 'баллов';
  if (mod10 === 1) return 'балл';
  if (mod10 >= 2 && mod10 <= 4) return 'балла';
  return 'баллов';
}

export function pluralBalls(total) {
  return `${total} ${scoreWord(total)}`;
}

export function strokeRateLabel(total, version = 'va') {
  const rates = version === 'vasc' ? STROKE_RATES_VASC : STROKE_RATES_VA;
  const max = version === 'vasc' ? 9 : 8;
  const rate = rates[Math.min(total, max)] ?? rates[max];
  return `Частота ишемического инсульта: ${rate} случая на 100 пациенто-лет.`;
}

export function interpretCha2ds2Va(total) {
  const strokeRate = STROKE_RATES_VA[Math.min(total, 8)] ?? STROKE_RATES_VA[8];

  if (total === 0) {
    return {
      category: 'none',
      recommendation: 'Антикоагулянтная терапия не рекомендуется.',
      strokeRate,
    };
  }

  if (total === 1) {
    return {
      category: 'consider',
      recommendation: 'Следует рассмотреть возможность назначения антикоагулянтов.',
      strokeRate,
    };
  }

  return {
    category: 'recommended',
    recommendation: 'Рекомендуется антикоагулянтная терапия.',
    strokeRate,
  };
}

/**
 * CHA₂DS₂-VASc: низкий риск — 0 у мужчин и до 1 у женщин (только пол).
 * Клинический (без пола) 0 → нет ОАК; 1 → рассмотреть; ≥2 → рекомендовать.
 */
export function interpretCha2ds2Vasc(total, sex) {
  const strokeRate = STROKE_RATES_VASC[Math.min(total, 9)] ?? STROKE_RATES_VASC[9];
  const sexPoints = sex === 'female' ? 1 : 0;
  const clinical = Math.max(0, total - sexPoints);

  if (clinical === 0) {
    return {
      category: 'none',
      recommendation:
        'Низкий риск тромбоэмболии. Антикоагулянтная терапия не рекомендуется.',
      strokeRate,
    };
  }

  if (clinical === 1) {
    return {
      category: 'consider',
      recommendation: 'Следует рассмотреть возможность назначения антикоагулянтов.',
      strokeRate,
    };
  }

  return {
    category: 'recommended',
    recommendation: 'Рекомендуется антикоагулянтная терапия.',
    strokeRate,
  };
}

export function isReady(input) {
  const version = normalizeVersion(input && input.version);
  const criteria = criteriaForVersion(version);
  return criteria.every((c) => {
    const v = input[c.id];
    return v != null && String(v).trim() !== '';
  });
}

export function calculate(input) {
  const data = input || {};
  const version = normalizeVersion(data.version);
  if (!isReady(data)) {
    throw new Error('Заполните все поля');
  }

  const criteria = criteriaForVersion(version);
  let total = 0;
  for (const criterion of criteria) {
    const selected = criterion.options.find((o) => o.value === data[criterion.id]);
    if (!selected) throw new Error('Заполните все поля');
    total += selected.points;
  }

  const interpreted =
    version === 'vasc'
      ? interpretCha2ds2Vasc(total, data.sex)
      : interpretCha2ds2Va(total);

  const { category, recommendation, strokeRate } = interpreted;
  const meta = VERSIONS[version];

  return {
    version,
    total,
    score: total,
    value: total,
    category,
    recommendation,
    strokeRate,
    strokeRateText: strokeRateLabel(total, version),
    interpretation: recommendation,
    resultLabel: meta.resultLabel,
    shortName: meta.shortName,
  };
}
