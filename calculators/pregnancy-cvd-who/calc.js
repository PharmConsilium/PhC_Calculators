/**
 * Модифицированная шкала сердечно-сосудистых рисков ВОЗ
 * для беременных с болезнями системы кровообращения.
 * Источник: клинический протокол / постановление Минздрава РБ.
 */

export const RISK_META = {
  I: {
    id: 'I',
    label: 'Риск I',
    short: 'Риска материнской смертности нет, низкий риск осложнений',
    full: 'Риск I (риска материнской смертности нет, низкий риск осложнений)'
  },
  II: {
    id: 'II',
    label: 'Риск II',
    short: 'Небольшое увеличение риска материнской смертности, умеренный риск осложнений',
    full: 'Риск II (небольшое увеличение риска материнской смертности, умеренный риск осложнений)'
  },
  II_III: {
    id: 'II_III',
    label: 'Риск II или III',
    short: 'Умеренный риск материнской смертности, умеренный/тяжелый риск осложнений',
    full: 'Риск II или III (умеренный риск материнской смертности, умеренный/тяжелый риск осложнений)'
  },
  III: {
    id: 'III',
    label: 'Риск III',
    short: 'Значительный риск материнской смертности, высокий риск осложнений',
    full: 'Риск III (значительный риск материнской смертности, высокий риск осложнений)'
  },
  IV: {
    id: 'IV',
    label: 'Риск IV',
    short: 'Беременность противопоказана. Чрезвычайно высокий риск материнской смертности или тяжелых осложнений',
    full: 'Риск IV (беременность противопоказана. Чрезвычайно высокий риск материнской смертности или тяжелых осложнений)'
  }
};

/** Мероприятия по категории риска (столбцы таблицы наблюдения). */
export const MEASURES_BY_RISK = {
  I: {
    consult:
      'Да',
    observation:
      'Организации здравоохранения при оказании медицинской помощи на первом–втором технологических уровнях оказания медицинской помощи',
    visits: '2 раза за период беременности',
    delivery: 'РНПЦ «Мать и дитя»'
  },
  II: {
    consult: 'Да',
    observation:
      'Организации здравоохранения при оказании медицинской помощи на первом–втором технологических уровнях оказания медицинской помощи',
    visits: 'Каждый триместр',
    delivery: 'РНПЦ «Мать и дитя»'
  },
  II_III: {
    consult: 'Да',
    observation:
      'Организации здравоохранения при оказании медицинской помощи на третьем технологическом уровне оказания медицинской помощи',
    visits: '1 раз в 2 месяца',
    delivery: 'РНПЦ «Мать и дитя»'
  },
  III: {
    consult:
      'Да, государственное учреждение «Республиканский научно-практический центр «Кардиология» Министерства здравоохранения (РНПЦ «Кардиология»)',
    observation:
      'РНПЦ «Мать и дитя», РНПЦ «Кардиология»',
    visits: '1–2 раза в месяц',
    delivery: 'РНПЦ «Мать и дитя», РНПЦ «Кардиология»'
  },
  IV: {
    consult: 'Да, РНПЦ «Кардиология»',
    observation: 'РНПЦ «Мать и дитя», РНПЦ «Кардиология»',
    visits: '2 раза в месяц',
    delivery: 'РНПЦ «Мать и дитя», РНПЦ «Кардиология»'
  }
};

export const MEASURE_LABELS = [
  { key: 'consult', title: 'Консультирование врачом-кардиологом' },
  { key: 'observation', title: 'Медицинское наблюдение беременности' },
  { key: 'visits', title: 'Минимальное количество визитов к врачу-кардиологу' },
  { key: 'delivery', title: 'Место родоразрешения' }
];

/**
 * Справочник названий МКБ-10 (ориентир, не заменяет клиническое кодирование).
 */
export const MKB_NAMES = {
  'I05.0': 'Митральный стеноз',
  'I27.0': 'Первичная легочная гипертензия',
  'I27.2': 'Другая вторичная легочная гипертензия',
  'I34.0': 'Митральная (клапанная) недостаточность',
  'I34.1': 'Пролапс (пролабирование) митрального клапана',
  'I35.0': 'Аортальный (клапанный) стеноз',
  'I35.1': 'Аортальная (клапанная) недостаточность',
  'I36.1': 'Неревматическая недостаточность трехстворчатого клапана',
  'I37.0': 'Стеноз клапана легочной артерии',
  'I37.1': 'Недостаточность клапана легочной артерии',
  'I42.0': 'Дилатационная кардиомиопатия',
  'I42.1': 'Обструктивная гипертрофическая кардиомиопатия',
  'I42.2': 'Другая гипертрофическая кардиомиопатия',
  'I47.1': 'Наджелудочковая тахикардия',
  'I47.2': 'Желудочковая тахикардия',
  I48: 'Фибрилляция и трепетание предсердий',
  'I49.1': 'Предсердная преждевременная деполяризация',
  'I49.3': 'Желудочковая преждевременная деполяризация',
  'I49.8': 'Другие уточненные нарушения сердечного ритма',
  'I50.0': 'Застойная сердечная недостаточность',
  'I50.1': 'Левожелудочковая недостаточность',
  'I71.2': 'Аневризма грудной части аорты без упоминания о разрыве',
  'I71.9': 'Аневризма аорты неуточненной локализации без упоминания о разрыве',
  'O90.3': 'Кардиомиопатия в послеродовом периоде',
  'Q20.3': 'Дискордантное желудочково-артериальное соединение',
  'Q20.5': 'Дискордантное предсердно-желудочковое соединение',
  'Q20–Q24': 'Врожденные аномалии сердечных камер и соединений',
  'Q21.0': 'Дефект межжелудочковой перегородки',
  'Q21.1': 'Дефект предсердной перегородки',
  'Q21.2': 'Дефект предсердно-желудочковой перегородки',
  'Q21.3': 'Тетрада Фалло',
  'Q22.1': 'Врожденный стеноз клапана легочной артерии',
  'Q22.5': 'Аномалия Эбштейна',
  'Q23.1': 'Врожденная недостаточность аортального клапана',
  'Q25.0': 'Открытый артериальный проток',
  'Q25.1': 'Коарктация аорты',
  'Q25.6': 'Стеноз легочной артерии',
  'Q26.2': 'Тотальный аномальный дренаж легочных вен',
  'Q79.6': 'Синдром Элерса-Данло',
  'Q87.4': 'Синдром Марфана',
  Q96: 'Синдром Тернера',
  'Z95.2': 'Наличие протеза сердечного клапана',
  'Z95.3': 'Наличие ксеногенного сердечного клапана',
  'Z95.8': 'Наличие других сердечных и сосудистых имплантатов и трансплантатов',
  'Z95.9': 'Наличие сердечного и сосудистого имплантата и трансплантата неуточненных'
};

function mkbCodes() {
  const out = [];
  for (let i = 0; i < arguments.length; i++) {
    const code = arguments[i];
    out.push({ code: code, name: MKB_NAMES[code] || code });
  }
  return out;
}

export function mkbText(mkb) {
  if (!mkb || !mkb.length) return '';
  return mkb
    .map(function (item) {
      return item.code + ' — ' + item.name;
    })
    .join('; ');
}

export function mkbSearchBlob(mkb) {
  if (!mkb || !mkb.length) return '';
  return mkb
    .map(function (item) {
      return item.code + ' ' + item.name;
    })
    .join(' ');
}

/**
 * Диагнозы как отдельные позиции для поиска.
 * risk — ключ RISK_META / MEASURES_BY_RISK.
 * mkb — ориентир по МКБ-10 (не заменяет клиническое кодирование).
 */
export const DIAGNOSES = [
  /* I */
  {
    id: 'i-1',
    risk: 'I',
    label: 'Стеноз легочной артерии',
    mkb: mkbCodes('Q25.6')
  },
  {
    id: 'i-2',
    risk: 'I',
    label: 'Открытый артериальный проток',
    mkb: mkbCodes('Q25.0')
  },
  {
    id: 'i-3',
    risk: 'I',
    label: 'Пролапс митрального клапана',
    mkb: mkbCodes('I34.1')
  },
  {
    id: 'i-4',
    risk: 'I',
    label:
      'Успешно оперированный порок сердца (дефект межпредсердной перегородки или дефект межжелудочковой перегородки, открытый артериальный проток, аномальный дренаж легочных вен)',
    mkb: mkbCodes('Q21.1', 'Q21.0', 'Q25.0', 'Q26.2')
  },
  {
    id: 'i-5',
    risk: 'I',
    label:
      'Редкие предсердные или желудочковые экстрасистолы (эктопический индекс менее 1 %)',
    mkb: mkbCodes('I49.1', 'I49.3')
  },
  {
    id: 'i-6',
    risk: 'I',
    label: 'Эктопический предсердный или желудочковый ритм, изолированный',
    mkb: mkbCodes('I49.8')
  },

  /* II */
  {
    id: 'ii-1',
    risk: 'II',
    label:
      'Неоперированный дефект межпредсердной перегородки или дефект межжелудочковой перегородки',
    mkb: mkbCodes('Q21.1', 'Q21.0')
  },
  {
    id: 'ii-2',
    risk: 'II',
    label: 'Корригированная тетрада Фалло',
    mkb: mkbCodes('Q21.3')
  },
  {
    id: 'ii-3',
    risk: 'II',
    label:
      'Транспозиция магистральных артерий с артериальным переключением без значительных остаточных повреждений',
    mkb: mkbCodes('Q20.3')
  },
  {
    id: 'ii-4',
    risk: 'II',
    label:
      'Большинство аритмий (частая предсердная и желудочковая экстрасистолия с эктопическим индексом до 10 %, НЖТ, неустойчивая ЖТ, ФП)',
    mkb: mkbCodes('I47.1', 'I47.2', 'I48', 'I49.1', 'I49.3')
  },
  {
    id: 'ii-5',
    risk: 'II',
    label: 'Синдром Тернера без дилатации аорты',
    mkb: mkbCodes('Q96')
  },

  /* II или III */
  {
    id: 'iiiii-1',
    risk: 'II_III',
    label: 'Легкое снижение функции ЛЖ (ФВ > 45 %)',
    mkb: mkbCodes('I50.1')
  },
  {
    id: 'iiiii-2',
    risk: 'II_III',
    label: 'ГКМП',
    mkb: mkbCodes('I42.1', 'I42.2')
  },
  {
    id: 'iiiii-3',
    risk: 'II_III',
    label:
      'Заболевание нативного или протезированного биологическим протезом клапана, которое не относится к I или IV риску (легкий митральный стеноз, умеренный аортальный стеноз)',
    mkb: mkbCodes('I05.0', 'I35.0', 'Z95.3')
  },
  {
    id: 'iiiii-4',
    risk: 'II_III',
    label: 'Умеренная клапанная регургитация',
    mkb: mkbCodes('I34.0', 'I35.1', 'I36.1', 'I37.1')
  },
  {
    id: 'iiiii-5',
    risk: 'II_III',
    label: 'Аномалия Эбштейна неосложненная',
    mkb: mkbCodes('Q22.5')
  },
  {
    id: 'iiiii-6',
    risk: 'II_III',
    label:
      'Синдром Марфана или другие наследственные заболевания аорты без дилатации',
    mkb: mkbCodes('Q87.4')
  },
  {
    id: 'iiiii-7',
    risk: 'II_III',
    label: 'Аорта менее 45 мм в сочетании с двустворчатым клапаном аорты',
    mkb: mkbCodes('Q23.1')
  },
  {
    id: 'iiiii-8',
    risk: 'II_III',
    label: 'Оперированная коарктация аорты',
    mkb: mkbCodes('Q25.1')
  },
  {
    id: 'iiiii-9',
    risk: 'II_III',
    label: 'Дефект предсердно-желудочковой перегородки',
    mkb: mkbCodes('Q21.2')
  },

  /* III */
  {
    id: 'iii-1',
    risk: 'III',
    label: 'Умеренное нарушение функции ЛЖ (ФВ 30–45 %)',
    mkb: mkbCodes('I50.1')
  },
  {
    id: 'iii-2',
    risk: 'III',
    label:
      'Устойчивый, гемодинамически значимый пароксизм ЖТ (длительностью более 30 секунд)',
    mkb: mkbCodes('I47.2')
  },
  {
    id: 'iii-3',
    risk: 'III',
    label: 'ПКМП в анамнезе с восстановленной функцией ЛЖ',
    mkb: mkbCodes('O90.3')
  },
  {
    id: 'iii-4',
    risk: 'III',
    label: 'Механический протез клапана',
    mkb: mkbCodes('Z95.2')
  },
  {
    id: 'iii-5',
    risk: 'III',
    label:
      'Системный правый желудочек с нормальной или умеренно сниженной функцией',
    mkb: mkbCodes('Q20.5')
  },
  {
    id: 'iii-6',
    risk: 'III',
    label: 'Операция Фонтена без осложнений',
    mkb: mkbCodes('Z95.8')
  },
  {
    id: 'iii-7',
    risk: 'III',
    label: 'Неоперированный цианотический порок сердца (не Эйзенменгер)',
    mkb: mkbCodes('Q20–Q24')
  },
  {
    id: 'iii-8',
    risk: 'III',
    label: 'Аномалия Эбштейна с любыми осложнениями',
    mkb: mkbCodes('Q22.5')
  },
  {
    id: 'iii-9',
    risk: 'III',
    label: 'Умеренный митральный стеноз',
    mkb: mkbCodes('I05.0')
  },
  {
    id: 'iii-10',
    risk: 'III',
    label: 'Тяжелый бессимптомный аортальный стеноз',
    mkb: mkbCodes('I35.0')
  },
  {
    id: 'iii-11',
    risk: 'III',
    label: 'Дилатация восходящего отдела аорты 40–45 мм при синдроме Марфана',
    mkb: mkbCodes('Q87.4')
  },
  {
    id: 'iii-12',
    risk: 'III',
    label:
      'Дилатация восходящего отдела аорты 45–50 мм при двустворчатом аортальном клапане, синдроме Тернера',
    mkb: mkbCodes('Q23.1', 'Q96')
  },
  {
    id: 'iii-13',
    risk: 'III',
    label: 'Дилатация восходящего отдела аорты до 50 мм при тетраде Фалло',
    mkb: mkbCodes('Q21.3')
  },

  /* IV */
  {
    id: 'iv-1',
    risk: 'IV',
    label: 'Все случаи ЛАГ',
    mkb: mkbCodes('I27.0', 'I27.2')
  },
  {
    id: 'iv-2',
    risk: 'IV',
    label:
      'Тяжелая системная дисфункция желудочков (ФВ менее 30 %), ФК сердечной недостаточности III–IV',
    mkb: mkbCodes('I50.0', 'I50.1')
  },
  {
    id: 'iv-3',
    risk: 'IV',
    label: 'ПКМП в анамнезе с сохраняющимся снижением функции ЛЖ',
    mkb: mkbCodes('O90.3')
  },
  {
    id: 'iv-4',
    risk: 'IV',
    label: 'Тяжелый митральный стеноз',
    mkb: mkbCodes('I05.0')
  },
  {
    id: 'iv-5',
    risk: 'IV',
    label: 'Тяжелый симптомный аортальный стеноз',
    mkb: mkbCodes('I35.0')
  },
  {
    id: 'iv-6',
    risk: 'IV',
    label:
      'Системный правый желудочек с умеренно или сильно сниженной желудочковой функцией',
    mkb: mkbCodes('Q20.5')
  },
  {
    id: 'iv-7',
    risk: 'IV',
    label:
      'Дилатация восходящего отдела аорты более 45 мм при синдроме Марфана',
    mkb: mkbCodes('Q87.4')
  },
  {
    id: 'iv-8',
    risk: 'IV',
    label:
      'Дилатация восходящего отдела аорты более 50 мм при двустворчатом аортальном клапане, синдроме Тернера',
    mkb: mkbCodes('Q23.1', 'Q96')
  },
  {
    id: 'iv-9',
    risk: 'IV',
    label: 'Тяжелая коарктация аорты',
    mkb: mkbCodes('Q25.1')
  },
  {
    id: 'iv-10',
    risk: 'IV',
    label: 'Синдром Элерса-Данло',
    mkb: mkbCodes('Q79.6')
  },
  {
    id: 'iv-11',
    risk: 'IV',
    label: 'Операция Фонтена с любыми осложнениями',
    mkb: mkbCodes('Z95.8')
  }
];

export function normalizeQuery(q) {
  return String(q || '')
    .toLowerCase()
    .replace(/ё/g, 'е')
    .replace(/\s+/g, ' ')
    .trim();
}

export function searchDiagnoses(query, limit) {
  const q = normalizeQuery(query);
  const max = limit == null ? 40 : limit;
  if (!q) return DIAGNOSES.slice(0, max);
  const tokens = q.split(' ').filter(Boolean);
  const scored = [];
  for (let i = 0; i < DIAGNOSES.length; i++) {
    const d = DIAGNOSES[i];
    const hay = normalizeQuery(
      d.label +
        ' ' +
        mkbSearchBlob(d.mkb) +
        ' ' +
        ((RISK_META[d.risk] || {}).label || '')
    );
    let ok = true;
    for (let t = 0; t < tokens.length; t++) {
      if (hay.indexOf(tokens[t]) === -1) {
        ok = false;
        break;
      }
    }
    if (ok) scored.push(d);
  }
  return scored.slice(0, max);
}

export function resolveById(id) {
  const diagnosis = DIAGNOSES.find(function (d) {
    return d.id === id;
  });
  if (!diagnosis) return null;
  const risk = RISK_META[diagnosis.risk];
  const measures = MEASURES_BY_RISK[diagnosis.risk];
  if (!risk || !measures) return null;
  return { diagnosis: diagnosis, risk: risk, measures: measures };
}

/** Для unit-тестов: WHO (diagnosisId) или ВТЭО (mode:'vte' / selectedIds). */
export function calculate(input) {
  if (input && (input.mode === 'vte' || input.selectedIds)) {
    return calculateVte(input);
  }
  const resolved = resolveById(input && input.diagnosisId);
  if (!resolved) return null;
  return {
    riskId: resolved.risk.id,
    riskLabel: resolved.risk.label,
    diagnosisLabel: resolved.diagnosis.label,
    mkb: mkbText(resolved.diagnosis.mkb),
    visits: resolved.measures.visits,
    consult: resolved.measures.consult,
    observation: resolved.measures.observation,
    delivery: resolved.measures.delivery
  };
}

/** Факторы риска ВТЭО (клинический протокол № 90). */
export const VTE_FACTORS = [
  {
    id: 'vte_prev',
    group: 'prev_vte',
    section: 'main',
    label:
      'Предшествующее ВТЭО (за исключением однократного эпизода, связанного с большим хирургическим вмешательством)',
    points: 4
  },
  {
    id: 'vte_surgery',
    group: 'prev_vte',
    section: 'main',
    label: 'Предшествующее ВТЭО, спровоцированное большим хирургическим вмешательством',
    points: 3
  },
  {
    id: 'thromb_high',
    section: 'main',
    label: 'Подтвержденное наличие тромбофилии высокого риска',
    points: 3
  },
  {
    id: 'comorbid',
    section: 'main',
    label:
      'Сопутствующие заболевания, например: онкологические заболевания, протезированные клапаны сердца, сердечная недостаточность, воспалительная полиартропатия или воспалительное заболевание кишечника, нефротический синдром, сахарный диабет I типа с нефропатией, серповидноклеточная анемия, наркомания с внутривенным введением наркотиков',
    points: 3
  },
  {
    id: 'thromb_low',
    section: 'main',
    label: 'Известная тромбофилия низкого риска (без ВТЭО)',
    points: 1
  },
  {
    id: 'age_35',
    section: 'main',
    label: 'Возраст (> 35 лет)',
    points: 1
  },
  {
    id: 'bmi_30_40',
    group: 'bmi',
    section: 'main',
    label: 'ИМТ ≥ 30 до < 40 (ИМТ, рассчитанный по весу женщины до беременности)',
    points: 1
  },
  {
    id: 'bmi_40',
    group: 'bmi',
    section: 'main',
    label: 'ИМТ ≥ 40 (ИМТ, рассчитанный по весу женщины до беременности)',
    points: 2
  },
  {
    id: 'parity_3',
    section: 'main',
    label: '> 3 родов',
    points: 1
  },
  {
    id: 'smoking',
    section: 'main',
    label: 'Курение',
    points: 1
  },
  {
    id: 'varicose',
    section: 'main',
    label: 'Варикозное расширение вен нижних конечностей тяжелой степени',
    points: 1
  },
  {
    id: 'obst_preeclampsia',
    section: 'obstetric',
    label: 'Преэклампсия во время настоящей беременности',
    points: 1
  },
  {
    id: 'obst_ivf',
    section: 'obstetric',
    label: 'Вспомогательные репродуктивные технологии',
    points: 1
  },
  {
    id: 'obst_multiple',
    section: 'obstetric',
    label: 'Многоплодная беременность',
    points: 1
  },
  {
    id: 'obst_cs_labor',
    group: 'cesarean',
    section: 'obstetric',
    label: 'Кесарево сечение в родах',
    points: 2
  },
  {
    id: 'obst_cs_elective',
    group: 'cesarean',
    section: 'obstetric',
    label: 'Плановое кесарево сечение',
    points: 1
  },
  {
    id: 'obst_operative_vaginal',
    section: 'obstetric',
    label: 'Вагинальное оперативное родоразрешение',
    points: 1
  },
  {
    id: 'obst_prolonged_labor',
    section: 'obstetric',
    label: 'Продолжительные роды (> 24 часов)',
    points: 1
  },
  {
    id: 'obst_pph',
    section: 'obstetric',
    label: 'Послеродовое кровотечение (> 1 литра или переливание крови)',
    points: 1
  },
  {
    id: 'obst_stillbirth',
    section: 'obstetric',
    label: 'Мертворождение в настоящую беременность',
    points: 1
  },
  {
    id: 'obst_preterm',
    section: 'obstetric',
    label: 'Преждевременные роды < 37 + 0 недели при настоящей беременности',
    points: 1
  },
  {
    id: 'temp_surgery',
    section: 'transient',
    label:
      'Любое хирургическое вмешательство во время беременности или послеродового периода, за исключением наложения швов на промежность сразу после родов, например, аппендэктомия, хирургическая стерилизация в послеродовом периоде',
    points: 3
  },
  {
    id: 'temp_hyperemesis',
    section: 'transient',
    label: 'Неукротимая рвота',
    points: 3
  },
  {
    id: 'temp_ohss',
    section: 'transient',
    label: 'Синдром гиперстимуляции яичников',
    points: 4
  },
  {
    id: 'temp_sepsis',
    section: 'transient',
    label: 'Сепсис',
    points: 1
  },
  {
    id: 'temp_immobility',
    section: 'transient',
    label: 'Ограничение подвижности, обезвоживание',
    points: 1
  }
];

export const VTE_SECTIONS = [
  { id: 'main', title: 'Факторы риска' },
  { id: 'obstetric', title: 'Акушерские факторы риска' },
  { id: 'transient', title: 'Преходящие факторы риска' }
];

const VTE_HIGH_EXCEPTION_IDS = {
  vte_prev: true,
  vte_surgery: true,
  thromb_high: true
};

function resolveVteSelection(selectedIds) {
  const selected = {};
  const ids = Array.isArray(selectedIds) ? selectedIds : [];
  for (let i = 0; i < ids.length; i++) selected[ids[i]] = true;

  const byGroup = {};
  const factors = [];
  for (let i = 0; i < VTE_FACTORS.length; i++) {
    const f = VTE_FACTORS[i];
    if (!selected[f.id]) continue;
    if (f.group) {
      if (!byGroup[f.group] || f.points > byGroup[f.group].points) {
        byGroup[f.group] = f;
      }
    } else {
      factors.push(f);
    }
  }
  const groupKeys = Object.keys(byGroup);
  for (let g = 0; g < groupKeys.length; g++) factors.push(byGroup[groupKeys[g]]);
  return factors;
}

/**
 * input.selectedIds: string[] — выбранные факторы ВТЭО.
 * Возвращает сумму баллов и рекомендации по профилактике НМГ.
 */
export function calculateVte(input) {
  const factors = resolveVteSelection(input && input.selectedIds);
  let score = 0;
  const selectedIds = [];
  for (let i = 0; i < factors.length; i++) {
    score += factors[i].points;
    selectedIds.push(factors[i].id);
  }

  const hasIvf = selectedIds.indexOf('obst_ivf') !== -1;
  const otherCount = hasIvf ? selectedIds.length - 1 : selectedIds.length;
  const ivfSpecial = hasIvf && otherCount >= 3;

  let hasHighException = false;
  for (let i = 0; i < selectedIds.length; i++) {
    if (VTE_HIGH_EXCEPTION_IDS[selectedIds[i]]) {
      hasHighException = true;
      break;
    }
  }

  let ruleId = 'none';
  let antenatal =
    'Медицинская профилактика НМГ по данной сумме баллов не требуется';
  let postnatal =
    'Медицинская профилактика НМГ по данной сумме баллов не требуется';

  if (ivfSpecial || score >= 4 || (score === 3 && hasHighException)) {
    ruleId = ivfSpecial ? 'ivf3' : score >= 4 ? 'ge4' : 'high3';
    antenatal = 'Медицинская профилактика НМГ на протяжении всей беременности';
    postnatal = 'Медицинская профилактика НМГ на протяжении 6 недель после родов';
  } else if (score === 3) {
    ruleId = 'score3';
    antenatal = 'Медицинская профилактика НМГ с 28 недели';
    postnatal = 'Медицинская профилактика НМГ на протяжении 6 недель после родов';
  } else if (score === 2) {
    ruleId = 'score2';
    antenatal = 'Медицинская профилактика НМГ не требуется';
    postnatal = 'Медицинская профилактика НМГ в течение 10 дней после родов';
  }

  return {
    score: score,
    selectedIds: selectedIds,
    factors: factors,
    ruleId: ruleId,
    ivfSpecial: ivfSpecial,
    antenatal: antenatal,
    postnatal: postnatal
  };
}

/** Препараты НМГ и режимы дозирования (протокол № 90). */
export const LMWH_DRUGS = [
  { id: 'nadroparin', label: 'Надропарин' },
  { id: 'enoxaparin', label: 'Эноксапарин' },
  { id: 'dalteparin', label: 'Далтепарин' }
];

export const LMWH_REGIMENS = [
  {
    id: 'prophylactic_lt100',
    label:
      'Профилактические дозы НМГ (низкая фиксированная доза, при массе тела менее 100 кг)'
  },
  {
    id: 'prophylactic_gt100',
    label: 'Профилактические дозы НМГ (при массе тела более 100 кг)'
  },
  {
    id: 'high_prophylactic',
    label:
      'Высокая профилактическая (промежуточная), показана при индексе массы тела (ИМТ) > 40 кг/м²'
  },
  { id: 'therapeutic', label: 'Терапевтическая доза' }
];

export const LMWH_DOSES = {
  prophylactic_lt100: {
    nadroparin:
      'раствор для инъекций, 2850 анти-Ха МЕ/0,3 мл по 0,3 мл 1 раз в сутки подкожно',
    enoxaparin:
      'раствор для инъекций, 4000 анти-Ха МЕ/0,4 мл по 0,4 мл 1 раз в сутки подкожно',
    dalteparin:
      'раствор для инъекций, 5000 анти-Ха МЕ в 0,2 мл раствора по 5000 ЕД 1 раз в сутки подкожно'
  },
  prophylactic_gt100: {
    nadroparin:
      'раствор для инъекций, 3800 анти-Ха МЕ/0,4 мл по 0,4 мл 1 раз в сутки подкожно',
    enoxaparin:
      'раствор для инъекций, 6000 анти-Ха МЕ/0,6 мл по 0,6 мл 1 раз в сутки подкожно',
    dalteparin:
      'раствор для инъекций, 7500 анти-Ха МЕ в 0,2 мл раствора по 7500 ЕД 1 раз в сутки подкожно'
  },
  high_prophylactic: {
    nadroparin:
      'раствор для инъекций, 2800 анти-Ха МЕ/0,3 мл по 0,3 мл каждые 12 часов или 0,6 мл 1 раз в сутки подкожно',
    enoxaparin:
      'раствор для инъекций, 4000 анти-Ха МЕ/0,4 мл по 0,4 мл подкожно каждые 12 часов или 80 мг 1 раз в сутки',
    dalteparin:
      'раствор для инъекций, 5000 анти-Ха МЕ в 0,2 мл раствора по 5000 ЕД каждые 12 часов или 10 000 единиц 1 раз в сутки подкожно'
  },
  therapeutic: {
    nadroparin:
      'раствор для инъекций, 86 ЕД/кг каждые 12 часов или 171 ЕД/кг 1 раз в сутки',
    enoxaparin:
      'раствор для инъекций, 1 мг (100 МЕ)/кг массы тела 2 раза в сутки подкожно, но не более 18 500 МЕ/сут',
    dalteparin:
      'раствор для инъекций, 100 МЕ/кг дважды в сутки или 200 ЕД/кг ежедневно подкожно'
  }
};

export function resolveLmwhDose(drugId, regimenId) {
  const row = LMWH_DOSES[regimenId];
  if (!row || !drugId) return null;
  const text = row[drugId];
  if (!text) return null;
  const drug = LMWH_DRUGS.find(function (d) {
    return d.id === drugId;
  });
  const regimen = LMWH_REGIMENS.find(function (r) {
    return r.id === regimenId;
  });
  return {
    drugId: drugId,
    drugLabel: drug ? drug.label : drugId,
    regimenId: regimenId,
    regimenLabel: regimen ? regimen.label : regimenId,
    doseText: text
  };
}
