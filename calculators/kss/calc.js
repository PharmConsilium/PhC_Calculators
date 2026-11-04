/**
 * Шкала Knee Society Score (KSS) — коленные и функциональные баллы.
 * Источник: клиническая шкала оценки общества коленного сустава (Insall et al.).
 *
 * Коленный балл (макс. 100): боль + амплитуда + базовая стабильность 25
 * + вычеты (дефицит разгибания, контрактура, ось, отклонения стабильности).
 * Функциональный балл (макс. 100): ходьба + лестница + вычет за опору.
 */

/** Базовая оценка стабильности: при нулевых вычетах даёт 25 из 100. */
export const STABILITY_BASE = 25;

export const INTERPRETATION_ROWS = [
  { range: '85 и более', label: 'отличный' },
  { range: '70–84', label: 'хороший' },
  { range: '60–69', label: 'удовлетворительный' },
  { range: 'меньше 60', label: 'неудовлетворительный' },
];

export const KNEE_ITEMS = [
  {
    id: 'pain',
    label: 'Боль',
    options: [
      { label: 'Нет', points: 50 },
      { label: 'Легкая/периодическая', points: 45 },
      { label: 'Легкая (при использовании лестницы)', points: 40 },
      { label: 'Легкая (при ходьбе и использовании лестницы)', points: 30 },
      { label: 'Умеренная/периодическая', points: 20 },
      { label: 'Умеренная/продолжающаяся', points: 10 },
      { label: 'Сильная', points: 0 },
    ],
  },
  {
    id: 'rom',
    label: 'Амплитуда движений',
    options: [
      { label: '0–5°', points: 1 },
      { label: '6–10°', points: 2 },
      { label: '11–15°', points: 3 },
      { label: '16–20°', points: 4 },
      { label: '21–25°', points: 5 },
      { label: '26–30°', points: 6 },
      { label: '31–35°', points: 7 },
      { label: '36–40°', points: 8 },
      { label: '41–45°', points: 9 },
      { label: '46–50°', points: 10 },
      { label: '51–55°', points: 11 },
      { label: '56–60°', points: 12 },
      { label: '61–65°', points: 13 },
      { label: '66–70°', points: 14 },
      { label: '71–75°', points: 15 },
      { label: '76–80°', points: 16 },
      { label: '81–85°', points: 17 },
      { label: '86–90°', points: 18 },
      { label: '91–95°', points: 19 },
      { label: '96–100°', points: 20 },
      { label: '101–105°', points: 21 },
      { label: '106–110°', points: 22 },
      { label: '111–115°', points: 23 },
      { label: '116–120°', points: 24 },
      { label: '121–125°', points: 25 },
    ],
  },
  {
    id: 'extensionLag',
    label: 'Дефицит активного разгибания',
    options: [
      { label: '0°', points: 0 },
      { label: 'Меньше 10°', points: -5 },
      { label: '10–20°', points: -10 },
      { label: 'Больше 20°', points: -15 },
    ],
  },
  {
    id: 'flexionContracture',
    label: 'Сгибательная контрактура',
    options: [
      { label: 'Меньше 5°', points: 0 },
      { label: '5–10°', points: -2 },
      { label: '10–15°', points: -5 },
      { label: '16–20°', points: -10 },
      { label: 'Больше 20°', points: -15 },
    ],
  },
  {
    id: 'alignment',
    label: 'Ось (варус или вальгус)',
    options: [
      { label: '0°', points: -15 },
      { label: '1°', points: -12 },
      { label: '2°', points: -9 },
      { label: '3°', points: -6 },
      { label: '4°', points: -3 },
      { label: '5–10°', points: 0 },
      { label: '11°', points: -3 },
      { label: '12°', points: -6 },
      { label: '13°', points: -9 },
      { label: '14°', points: -12 },
      { label: '15°', points: -15 },
      { label: 'Больше 15°', points: -20 },
    ],
  },
  {
    id: 'stabilityAp',
    label: 'Стабильность: передне-задняя',
    options: [
      { label: 'Меньше 5 мм', points: 0 },
      { label: '5–10 мм', points: -5 },
      { label: 'Больше 10 мм', points: -10 },
    ],
  },
  {
    id: 'stabilityMl',
    label: 'Стабильность: срединно-боковая',
    options: [
      { label: 'Меньше 5°', points: 0 },
      { label: '6–9°', points: -5 },
      { label: '10–14°', points: -10 },
      { label: 'Больше 15°', points: -15 },
    ],
  },
];

export const FUNCTION_ITEMS = [
  {
    id: 'walking',
    label: 'Ходьба',
    hint: 'Средняя длина квартала — 100–120 м.',
    options: [
      { label: 'Без ограничений', points: 50 },
      { label: 'Меньше 10 кварталов', points: 40 },
      { label: '5–10 кварталов', points: 30 },
      { label: 'Меньше 5 кварталов', points: 20 },
      { label: 'Только дома', points: 10 },
      { label: 'Невозможно', points: 0 },
    ],
  },
  {
    id: 'stairs',
    label: 'Лестница',
    options: [
      { label: 'Обычный подъем и спуск', points: 50 },
      { label: 'Обычный подъем/спуск с перилами', points: 35 },
      { label: 'Подъем и спуск с перилами', points: 20 },
      { label: 'Подъем с перилами/невозможность спуска', points: 10 },
      { label: 'Невозможность использования лестницы', points: 0 },
    ],
  },
  {
    id: 'support',
    label: 'Дополнительная опора',
    options: [
      { label: 'Не использую', points: 0 },
      { label: 'Трость/костыль', points: -5 },
      { label: 'Две трости/костыли', points: -10 },
      { label: 'Передвижная опора (ходунки)', points: -20 },
    ],
  },
];

export const ALL_ITEMS = [...KNEE_ITEMS, ...FUNCTION_ITEMS];

export function formatPoints(points) {
  if (points > 0) return `+${points}`;
  return String(points);
}

export function interpretSection(score) {
  if (score >= 85) {
    return { category: 'excellent', interpretation: 'Отличный результат (85 и более баллов)' };
  }
  if (score >= 70) {
    return { category: 'good', interpretation: 'Хороший результат (70–84 баллов)' };
  }
  if (score >= 60) {
    return { category: 'fair', interpretation: 'Удовлетворительный результат (60–69 баллов)' };
  }
  return { category: 'poor', interpretation: 'Неудовлетворительный результат (меньше 60 баллов)' };
}

function getOption(item, raw) {
  if (raw === undefined || raw === null || raw === '') return null;
  const key = String(raw);
  const byKey = item.options.find((opt) => optionKey(opt) === key);
  if (byKey) return byKey;
  const asNum = Number(raw);
  if (!Number.isFinite(asNum)) return null;
  return item.options.find((opt) => opt.points === asNum) ?? null;
}

export function optionKey(opt) {
  return `${opt.points}::${opt.label}`;
}

export function calculateKss(input = {}) {
  const missing = [];
  const scores = {};

  for (const item of ALL_ITEMS) {
    const option = getOption(item, input[item.id]);
    if (!option) {
      missing.push(item.id);
      continue;
    }
    scores[item.id] = option.points;
  }

  if (missing.length) {
    return {
      status: 'INCOMPLETE',
      kneeScore: null,
      functionScore: null,
      kneeCategory: null,
      functionCategory: null,
      kneeInterpretation: null,
      functionInterpretation: null,
      scores: null,
      missing,
    };
  }

  const kneeRaw =
    STABILITY_BASE +
    scores.pain +
    scores.rom +
    scores.extensionLag +
    scores.flexionContracture +
    scores.alignment +
    scores.stabilityAp +
    scores.stabilityMl;
  const functionRaw = scores.walking + scores.stairs + scores.support;

  const kneeScore = Math.max(0, Math.min(100, kneeRaw));
  const functionScore = Math.max(0, Math.min(100, functionRaw));

  const kneeInfo = interpretSection(kneeScore);
  const functionInfo = interpretSection(functionScore);

  return {
    status: 'OK',
    kneeScore,
    functionScore,
    kneeCategory: kneeInfo.category,
    functionCategory: functionInfo.category,
    kneeInterpretation: kneeInfo.interpretation,
    functionInterpretation: functionInfo.interpretation,
    scores,
    missing: [],
  };
}

export function calculate(input = {}) {
  return calculateKss(input);
}
