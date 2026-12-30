/**
 * Фототерапия в неонатологии — пороги билирубина по массе тела при рождении.
 * Диапазоны: нижняя граница — при факторах риска / начале показаний;
 * верхняя — абсолютные показания в пределах зоны.
 */

/** @typedef {{ id: string, label: string, weightMin: number, weightMax: number | null, photoMin: number, photoMax: number, opcMin: number, opcMax: number }} WeightBand */

/** @type {WeightBand[]} */
export const WEIGHT_BANDS = [
  {
    id: 'lt1500',
    label: '< 1500 г',
    weightMin: 0,
    weightMax: 1499,
    photoMin: 85,
    photoMax: 140,
    opcMin: 220,
    opcMax: 275,
  },
  {
    id: '1500-1999',
    label: '1500 – 1999 г',
    weightMin: 1500,
    weightMax: 1999,
    photoMin: 140,
    photoMax: 200,
    opcMin: 275,
    opcMax: 300,
  },
  {
    id: '2000-2500',
    label: '2000 – 2500 г',
    weightMin: 2000,
    weightMax: 2500,
    photoMin: 190,
    photoMax: 240,
    opcMin: 300,
    opcMax: 340,
  },
  {
    id: 'gt2500',
    label: '> 2500 г',
    weightMin: 2501,
    weightMax: null,
    photoMin: 255,
    photoMax: 295,
    opcMin: 340,
    opcMax: 375,
  },
];

export function findWeightBand(weightG) {
  if (!Number.isFinite(weightG) || weightG <= 0) return null;
  for (const band of WEIGHT_BANDS) {
    if (weightG < band.weightMin) continue;
    if (band.weightMax == null || weightG <= band.weightMax) return band;
  }
  return null;
}

/**
 * @returns {{
 *   category: 'none' | 'photo-risk' | 'photo' | 'opc-risk' | 'opc',
 *   title: string,
 *   interpretation: string
 * }}
 */
export function interpretBilirubin(bili, band) {
  if (bili < band.photoMin) {
    return {
      category: 'none',
      title: 'Фототерапия не показана',
      interpretation: `Уровень билирубина ниже порога фототерапии для массы ${band.label} (< ${band.photoMin} мкмоль/л).`,
    };
  }
  if (bili < band.photoMax) {
    return {
      category: 'photo-risk',
      title: 'Рассмотреть фототерапию',
      interpretation: `Билирубин в зоне фототерапии (${band.photoMin}–${band.photoMax} мкмоль/л). Нижняя граница диапазона — при наличии факторов риска.`,
    };
  }
  if (bili < band.opcMin) {
    return {
      category: 'photo',
      title: 'Фототерапия показана',
      interpretation: `Билирубин ≥ ${band.photoMax} мкмоль/л при массе ${band.label}. Показана фототерапия; порог ОПК — ${band.opcMin}–${band.opcMax} мкмоль/л.`,
    };
  }
  if (bili < band.opcMax) {
    return {
      category: 'opc-risk',
      title: 'Рассмотреть ОПК',
      interpretation: `Билирубин в зоне обменного переливания крови (${band.opcMin}–${band.opcMax} мкмоль/л). Нижняя граница — при факторах риска; продолжайте интенсивную фототерапию.`,
    };
  }
  return {
    category: 'opc',
    title: 'ОПК показан',
    interpretation: `Билирубин ≥ ${band.opcMax} мкмоль/л при массе ${band.label}. Показано обменное переливание крови (ОПК).`,
  };
}

function parsePositive(value, { max } = {}) {
  if (value === null || value === undefined || value === '') return null;
  const n = typeof value === 'number' ? value : Number(String(value).trim().replace(',', '.'));
  if (!Number.isFinite(n) || n <= 0) return { error: true };
  if (max != null && n > max) return { error: true, message: `Укажите значение до ${max}` };
  return { value: n };
}

export function calculate(input) {
  const weight =
    typeof input.weightG === 'number'
      ? { value: input.weightG }
      : parsePositive(input.weightG, { max: 6000 });
  if (!weight || weight.error) {
    throw new Error(weight?.message || 'Укажите массу тела при рождении больше 0');
  }

  const bili =
    typeof input.bilirubinUmol === 'number'
      ? { value: input.bilirubinUmol }
      : parsePositive(input.bilirubinUmol, { max: 1000 });
  if (!bili || bili.error) {
    throw new Error(bili?.message || 'Укажите уровень билирубина больше 0');
  }

  const band = findWeightBand(weight.value);
  if (!band) throw new Error('Не удалось определить группу по массе тела');

  const verdict = interpretBilirubin(bili.value, band);

  return {
    status: 'OK',
    weightG: weight.value,
    bilirubinUmol: bili.value,
    bandId: band.id,
    bandLabel: band.label,
    thresholds: {
      photoMin: band.photoMin,
      photoMax: band.photoMax,
      opcMin: band.opcMin,
      opcMax: band.opcMax,
    },
    category: verdict.category,
    title: verdict.title,
    interpretation: verdict.interpretation,
  };
}
