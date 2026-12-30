/**
 * Тесты RUS-AUDIT и RUS-AUDIT-S (AUDIT / AUDIT-S).
 * Источник: ВОЗ, адаптация для РФ (RUS-AUDIT, 2021; RUS-AUDIT-S, 2022).
 * @see https://psytests.org/diag/audit.html
 */

const FREQ_0_4 = [
  { value: 0, text: 'Никогда' },
  { value: 1, text: 'Реже одного раза в месяц' },
  { value: 2, text: 'Ежемесячно' },
  { value: 3, text: 'Еженедельно' },
  { value: 4, text: 'Ежедневно или почти ежедневно' },
];

const YES_NO_0_2_4 = [
  { value: 0, text: 'Никогда' },
  { value: 2, text: 'Да, более 12 месяцев назад' },
  { value: 4, text: 'Да, в течение последних 12 месяцев' },
];

export const AUDIT_ITEMS = [
  {
    id: 'q1',
    label: '1. Как часто Вы употребляете алкогольные напитки?',
    options: [
      { value: 0, text: 'Никогда' },
      { value: 1, text: 'Раз в месяц или реже' },
      { value: 2, text: '2–4 раза в месяц' },
      { value: 3, text: '2–3 раза в неделю' },
      { value: 4, text: '4 раза в неделю и чаще' },
    ],
  },
  {
    id: 'q2',
    label:
      '2. Сколько алкогольных напитков (стандартных порций) Вы употребляете в типичный день, когда выпиваете?',
    hint: 'Одна стандартная порция содержит 10 г этилового спирта (примерно 250 мл пива 4,5–5%, 100 мл вина 12–13% или 30 мл крепкого алкоголя 40%).',
    options: [
      { value: 0, text: '1–2 стандартные порции' },
      { value: 1, text: '3–4 стандартные порции' },
      { value: 2, text: '5–6 стандартных порций' },
      { value: 3, text: '7–9 стандартных порций' },
      { value: 4, text: '10 стандартных порций и больше' },
    ],
  },
  {
    id: 'q3',
    label:
      '3. Как часто Вы употребляете как минимум 1,5 л пива, или как минимум 180 мл крепкого алкоголя, или как минимум бутылку вина или шампанского (750 мл) в течение 24 часов?',
    options: FREQ_0_4,
  },
  {
    id: 'q4',
    label:
      '4. Как часто за последние 12 месяцев Вы не могли остановиться, начав употреблять алкогольные напитки?',
    options: FREQ_0_4,
  },
  {
    id: 'q5',
    label:
      '5. Как часто за последние 12 месяцев из-за выпивки Вы не сделали то, что от Вас обычно ожидалось?',
    options: FREQ_0_4,
  },
  {
    id: 'q6',
    label:
      '6. Как часто за последние 12 месяцев Вам необходимо было выпить утром, чтобы прийти в себя после выпивки (опохмелиться)?',
    options: FREQ_0_4,
  },
  {
    id: 'q7',
    label:
      '7. Как часто за последние 12 месяцев Вы испытывали чувство вины или сожаления после выпивки?',
    options: FREQ_0_4,
  },
  {
    id: 'q8',
    label:
      '8. Как часто за последние 12 месяцев Вы были неспособны вспомнить, что было накануне, из-за того, что Вы выпивали?',
    options: FREQ_0_4,
  },
  {
    id: 'q9',
    label:
      '9. Являлось ли Ваше употребление алкогольных напитков причиной травмы у Вас или у других людей?',
    options: YES_NO_0_2_4,
  },
  {
    id: 'q10',
    label:
      '10. Случалось ли, что Ваш близкий человек или родственник, друг или врач беспокоился насчет употребления Вами алкоголя или советовал выпивать меньше?',
    options: YES_NO_0_2_4,
  },
];

/** RUS-AUDIT-S: вопросы 3, 9 и 10 полной версии. */
export const AUDIT_S_ITEMS = [
  {
    id: 's1',
    label:
      '1. Как часто Вы употребляете как минимум 1,5 л пива, или как минимум 180 мл крепкого алкоголя, или как минимум бутылку вина или шампанского (750 мл) в течение 24 часов?',
    options: FREQ_0_4,
  },
  {
    id: 's2',
    label:
      '2. Являлось ли Ваше употребление алкогольных напитков причиной травмы у Вас или у других людей?',
    options: YES_NO_0_2_4,
  },
  {
    id: 's3',
    label:
      '3. Случалось ли, что Ваш близкий человек или родственник, друг или врач беспокоился насчет употребления Вами алкоголя или советовал выпивать меньше?',
    options: YES_NO_0_2_4,
  },
];

export const ZONE_TEXTS = {
  I: 'Относительно низкий риск возникновения проблем, связанных с употреблением алкоголя.',
  II: 'Опасное употребление алкоголя — употребление алкоголя, которое увеличивает риск возникновения вредных последствий для человека или для окружающих его людей.',
  III: 'Пагубное употребление алкоголя — употребление алкоголя, которое приводит к последствиям для физического и психического здоровья.',
  IV: 'Риск возможной алкогольной зависимости.',
};

export const ZONE_TACTICS = {
  I: 'Предоставить информационные материалы о неблагоприятном влиянии алкоголя на здоровье.',
  II: 'Провести профилактическое консультирование: информировать о факторах риска и дать рекомендации по изменению образа жизни.',
  III: 'Краткое вмешательство / мотивационное интервьюирование; мотивировать на обращение к врачу психиатру-наркологу.',
  IV: 'Дальнейшее обследование, возможное направление к врачу психиатру-наркологу.',
};

/** Пороги RUS-AUDIT (полный тест, макс. 40). */
export function interpretAudit(total, sex) {
  const s = String(sex || '').toLowerCase();
  if (s !== 'male' && s !== 'female') {
    return { zone: null, interpretation: null, tactic: null };
  }
  let zone;
  if (s === 'male') {
    if (total <= 8) zone = 'I';
    else if (total <= 13) zone = 'II';
    else if (total <= 16) zone = 'III';
    else zone = 'IV';
  } else {
    if (total <= 4) zone = 'I';
    else if (total <= 9) zone = 'II';
    else if (total <= 10) zone = 'III';
    else zone = 'IV';
  }
  return {
    zone,
    interpretation: ZONE_TEXTS[zone],
    tactic: ZONE_TACTICS[zone],
  };
}

/** Пороги RUS-AUDIT-S (3 вопроса, макс. 12). */
export function interpretAuditS(total, sex) {
  const s = String(sex || '').toLowerCase();
  if (s !== 'male' && s !== 'female') {
    return { zone: null, interpretation: null, tactic: null };
  }
  let zone;
  if (s === 'male') {
    if (total <= 3) zone = 'I';
    else if (total <= 6) zone = 'II';
    else if (total <= 7) zone = 'III';
    else zone = 'IV';
  } else {
    if (total <= 1) zone = 'I';
    else if (total <= 4) zone = 'II';
    else if (total <= 5) zone = 'III';
    else zone = 'IV';
  }
  return {
    zone,
    interpretation: ZONE_TEXTS[zone],
    tactic: ZONE_TACTICS[zone],
  };
}

function scoreItems(items, answers, { q1NeverZeros = null } = {}) {
  const missing = [];
  let total = 0;
  const scores = {};

  for (const item of items) {
    if (q1NeverZeros && q1NeverZeros.includes(item.id)) {
      scores[item.id] = 0;
      continue;
    }
    if (!(item.id in answers) || answers[item.id] === null || answers[item.id] === undefined || answers[item.id] === '') {
      missing.push(item.id);
      continue;
    }
    const n = Number(answers[item.id]);
    if (!Number.isFinite(n)) {
      missing.push(item.id);
      continue;
    }
    scores[item.id] = n;
    total += n;
  }

  return { total, missing, scores };
}

/**
 * @param {{ mode: 'audit'|'audit-s', sex: 'male'|'female', answers: Record<string, number> }} input
 */
export function calculate(input) {
  const mode = input.mode === 'audit-s' ? 'audit-s' : 'audit';
  const sex = input.sex;
  const answers = input.answers || {};

  if (sex !== 'male' && sex !== 'female') {
    return {
      status: 'INCOMPLETE',
      mode,
      total: null,
      zone: null,
      interpretation: null,
      tactic: null,
      missing: ['sex'],
    };
  }

  if (mode === 'audit') {
    const q1 = answers.q1;
    const neverDrinks = Number(q1) === 0;
    const skipIds = neverDrinks ? ['q2', 'q3', 'q4', 'q5', 'q6', 'q7', 'q8'] : null;
    const needed = neverDrinks
      ? AUDIT_ITEMS.filter((i) => i.id === 'q1' || i.id === 'q9' || i.id === 'q10')
      : AUDIT_ITEMS;
    const { total, missing, scores } = scoreItems(needed, answers, {
      q1NeverZeros: skipIds,
    });
    // Add zeroed skip scores into total (already 0)
    if (skipIds) {
      for (const id of skipIds) scores[id] = 0;
    }
    if (missing.length) {
      return {
        status: 'INCOMPLETE',
        mode,
        total: null,
        zone: null,
        interpretation: null,
        tactic: null,
        missing,
        scores,
      };
    }
    const interp = interpretAudit(total, sex);
    return {
      status: 'OK',
      mode,
      total,
      max: 40,
      zone: interp.zone,
      interpretation: interp.interpretation,
      tactic: interp.tactic,
      missing: [],
      scores,
    };
  }

  const { total, missing, scores } = scoreItems(AUDIT_S_ITEMS, answers);
  if (missing.length) {
    return {
      status: 'INCOMPLETE',
      mode,
      total: null,
      zone: null,
      interpretation: null,
      tactic: null,
      missing,
      scores,
    };
  }
  const interp = interpretAuditS(total, sex);
  return {
    status: 'OK',
    mode,
    total,
    max: 12,
    zone: interp.zone,
    interpretation: interp.interpretation,
    tactic: interp.tactic,
    missing: [],
    scores,
  };
}
