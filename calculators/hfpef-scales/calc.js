/**
 * Диагностические шкалы ХСНсФВ: H2FPEF и HFA-PEFF.
 * Источник: КП МЗ РБ от 28.04.2026 № 46, приложения 4–5.
 */

export const VERSIONS = {
  h2fpef: {
    id: 'h2fpef',
    shortName: 'H2FPEF',
    resultLabel: 'Показатель H2FPEF',
  },
  'hfa-peff': {
    id: 'hfa-peff',
    shortName: 'HFA-PEFF',
    resultLabel: 'Показатель HFA-PEFF',
  },
};

/** H2FPEF: да/нет по предикторам, сумма 0–9 */
export const H2FPEF_CRITERIA = [
  {
    id: 'heavy',
    letter: 'H₂',
    term: 'Heavy',
    label: 'Нарушение жирового обмена с индексом массы тела > 30 кг/м²',
    points: 2,
  },
  {
    id: 'hypertensive',
    letter: 'H₂',
    term: 'Hypertensive',
    label: 'Артериальная гипертензия, требующая приема > 2 гипотензивных ЛП',
    points: 1,
  },
  {
    id: 'fibrillation',
    letter: 'F',
    term: 'Fibrillation',
    label: 'ФП (пароксизмальная или постоянная)',
    points: 3,
  },
  {
    id: 'pulmonary',
    letter: 'P',
    term: 'Pulmonary',
    label: 'Легочная гипертензия с СДЛА > 35 мм рт. ст.',
    points: 1,
  },
  {
    id: 'elder',
    letter: 'E',
    term: 'Elder',
    label: 'Возраст > 60 лет',
    points: 1,
  },
  {
    id: 'filling',
    letter: 'F',
    term: 'Filling pressure',
    label: "Повышенное давление наполнения ЛЖ с E/e' > 9",
    points: 1,
  },
];

/**
 * HFA-PEFF: три домена. В каждом — нет / малый (1) / большой (2).
 * Критерии приведены для ориентира клинициста.
 */
export const HFA_PEFF_DOMAINS = [
  {
    id: 'functional',
    label: 'Функциональные параметры',
    majorHint:
      "септальная e' < 7 см/с или латеральная e' < 10 см/с (< 75 лет); септальная e' < 5 см/с или латеральная e' < 7 см/с (≥ 75 лет); средняя E/e' ≥ 15; скорость ТР > 2,8 м/с; градиент СДЛА > 35 мм рт. ст.",
    minorHint: "средняя E/e' 9–14; GLS < 16 %",
  },
  {
    id: 'morphological',
    label: 'Морфологические параметры',
    majorHint:
      'ИОЛП > 34 мл/м² (синусовый ритм) / > 40 мл/м² (ФП); ИММЛЖ ≥ 149 г/м² (м) или ≥ 122 г/м² (ж) и ОТС ЛЖ > 0,42',
    minorHint:
      'ИОЛП 29–34 мл/м² (синусовый ритм) / 34–40 мл/м² (ФП); ИММЛЖ ≥ 115 г/м² (м) или ≥ 95 г/м² (ж); ОТС ЛЖ > 0,42; толщина стенки ЛЖ в диастолу ≥ 12 мм',
  },
  {
    id: 'biomarkers',
    label: 'Биомаркеры',
    majorHint:
      'NT-proBNP > 220 пг/мл / BNP > 80 пг/мл (синусовый ритм); NT-proBNP > 660 пг/мл / BNP > 240 пг/мл (ФП)',
    minorHint:
      'NT-proBNP 125–220 пг/мл / BNP 35–80 пг/мл (синусовый ритм); NT-proBNP 365–660 пг/мл / BNP 105–240 пг/мл (ФП)',
  },
];

export const HFA_PEFF_LEVELS = [
  { value: 'none', label: 'Нет', points: 0 },
  { value: 'minor', label: 'Малый критерий', points: 1 },
  { value: 'major', label: 'Большой критерий', points: 2 },
];

export function normalizeVersion(version) {
  return version === 'hfa-peff' ? 'hfa-peff' : 'h2fpef';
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

export function interpretH2fpef(total) {
  if (total <= 1) {
    return {
      category: 'low',
      recommendation: 'Диагноз ХСНсФВ маловероятен.',
    };
  }
  if (total <= 5) {
    return {
      category: 'intermediate',
      recommendation:
        'Неопределённая вероятность диагноза ХСНсФВ. Окончательный диагноз требует инвазивной оценки гемодинамики и (или) дополнительных нагрузочных тестов.',
    };
  }
  return {
    category: 'high',
    recommendation: 'Диагноз ХСНсФВ высоковероятный.',
  };
}

export function interpretHfaPeff(total) {
  if (total <= 1) {
    return {
      category: 'low',
      recommendation: 'Диагноз ХСНсФВ маловероятен.',
    };
  }
  if (total <= 4) {
    return {
      category: 'intermediate',
      recommendation:
        'Неопределённая вероятность диагноза ХСНсФВ. Окончательный диагноз требует инвазивной оценки гемодинамики и (или) дополнительных нагрузочных тестов.',
    };
  }
  return {
    category: 'high',
    recommendation: 'Диагноз ХСНсФВ высоковероятный.',
  };
}

export function isReady(input) {
  const data = input || {};
  const version = normalizeVersion(data.version);
  if (version === 'h2fpef') {
    return H2FPEF_CRITERIA.every((c) => data[c.id] === 'yes' || data[c.id] === 'no');
  }
  return HFA_PEFF_DOMAINS.every((d) => {
    const v = data[d.id];
    return v === 'none' || v === 'minor' || v === 'major';
  });
}

export function calculate(input) {
  const data = input || {};
  const version = normalizeVersion(data.version);
  if (!isReady(data)) throw new Error('Заполните все поля');

  let total = 0;
  if (version === 'h2fpef') {
    H2FPEF_CRITERIA.forEach((c) => {
      if (data[c.id] === 'yes') total += c.points;
    });
  } else {
    HFA_PEFF_DOMAINS.forEach((d) => {
      const level = HFA_PEFF_LEVELS.find((l) => l.value === data[d.id]);
      total += level ? level.points : 0;
    });
  }

  const interpreted = version === 'h2fpef' ? interpretH2fpef(total) : interpretHfaPeff(total);
  const meta = VERSIONS[version];

  return {
    version,
    total,
    score: total,
    value: total,
    category: interpreted.category,
    recommendation: interpreted.recommendation,
    interpretation: interpreted.recommendation,
    resultLabel: meta.resultLabel,
    shortName: meta.shortName,
  };
}
