/**
 * Диабетическая нейропатия — DNS (Meijer) + MNSI (Feldman / Michigan).
 * DNS: ≥1 из 4 = симптоматическая полинейропатия.
 * MNSI опросник: макс. 13 (п.4 и п.10 не в сумме); порог ≥7.
 * MNSI осмотр: макс. 8; порог ≥2,5 (необязательный).
 */

export const DNS_ITEMS = [
  {
    id: 'dns1',
    label: 'Неустойчивость при ходьбе',
  },
  {
    id: 'dns2',
    label:
      'Жгучая, ноющая боль или болезненность ног/стоп (не перемежающаяся хромота)',
  },
  {
    id: 'dns3',
    label: 'Покалывание в ногах или стопах',
  },
  {
    id: 'dns4',
    label: 'Онемение ног или стоп',
  },
];

/** MNSI questionnaire: scoreMode yes|no|exclude */
export const MNSI_Q_ITEMS = [
  { id: 'mq1', label: 'Онемение ног и/или стоп', scoreMode: 'yes' },
  { id: 'mq2', label: 'Жгучая боль в ногах и/или стопах', scoreMode: 'yes' },
  {
    id: 'mq3',
    label: 'Стопы слишком чувствительны к прикосновению',
    scoreMode: 'yes',
  },
  {
    id: 'mq4',
    label: 'Судороги в ногах и/или стопах (кровообращение, не входит в сумму)',
    scoreMode: 'exclude',
  },
  { id: 'mq5', label: 'Покалывание в ногах или стопах', scoreMode: 'yes' },
  {
    id: 'mq6',
    label: 'Боль, когда одеяло касается кожи',
    scoreMode: 'yes',
  },
  {
    id: 'mq7',
    label: 'В ванне или душе отличаете горячую воду от холодной',
    scoreMode: 'no',
  },
  { id: 'mq8', label: 'Была открытая язва на стопе', scoreMode: 'yes' },
  {
    id: 'mq9',
    label: 'Врач говорил о диабетической нейропатии',
    scoreMode: 'yes',
  },
  {
    id: 'mq10',
    label: 'Слабость во всём теле большую часть времени (не входит в сумму)',
    scoreMode: 'exclude',
  },
  { id: 'mq11', label: 'Симптомы хуже ночью', scoreMode: 'yes' },
  { id: 'mq12', label: 'Ноги болят при ходьбе', scoreMode: 'yes' },
  {
    id: 'mq13',
    label: 'Ощущаете стопы, когда идёте',
    scoreMode: 'no',
  },
  {
    id: 'mq14',
    label: 'Кожа стоп настолько сухая, что трескается',
    scoreMode: 'yes',
  },
  { id: 'mq15', label: 'Была ампутация', scoreMode: 'yes' },
];

export const MNSI_EXAM_ITEMS = [
  {
    id: 'exFootL',
    label: 'Вид стопы, слева: деформация, сухость, мозоль, инфекция, трещина',
    options: [
      { value: 0, text: 'Норма' },
      { value: 1, text: 'Есть изменения' },
    ],
  },
  {
    id: 'exFootR',
    label: 'Вид стопы, справа: деформация, сухость, мозоль, инфекция, трещина',
    options: [
      { value: 0, text: 'Норма' },
      { value: 1, text: 'Есть изменения' },
    ],
  },
  {
    id: 'exUlcerL',
    label: 'Язва, слева',
    options: [
      { value: 0, text: 'Нет' },
      { value: 1, text: 'Есть' },
    ],
  },
  {
    id: 'exUlcerR',
    label: 'Язва, справа',
    options: [
      { value: 0, text: 'Нет' },
      { value: 1, text: 'Есть' },
    ],
  },
  {
    id: 'exReflexL',
    label: 'Ахиллов рефлекс, слева (0,5 = приём Ендрассика)',
    options: [
      { value: 0, text: 'Сохранён' },
      { value: 0.5, text: 'Только с приёмом Ендрассика' },
      { value: 1, text: 'Отсутствует' },
    ],
  },
  {
    id: 'exReflexR',
    label: 'Ахиллов рефлекс, справа (0,5 = приём Ендрассика)',
    options: [
      { value: 0, text: 'Сохранён' },
      { value: 0.5, text: 'Только с приёмом Ендрассика' },
      { value: 1, text: 'Отсутствует' },
    ],
  },
  {
    id: 'exVibL',
    label: 'Вибрация I пальца, слева (камертон 128 Гц)',
    options: [
      { value: 0, text: 'Сохранена' },
      { value: 0.5, text: 'Снижена' },
      { value: 1, text: 'Отсутствует' },
    ],
  },
  {
    id: 'exVibR',
    label: 'Вибрация I пальца, справа (камертон 128 Гц)',
    options: [
      { value: 0, text: 'Сохранена' },
      { value: 0.5, text: 'Снижена' },
      { value: 1, text: 'Отсутствует' },
    ],
  },
];

export const DNS_MAX = 4;
export const MNSI_Q_MAX = 13;
export const MNSI_EXAM_MAX = 8;
export const DNS_THRESHOLD = 1;
export const MNSI_Q_THRESHOLD = 7;
export const MNSI_EXAM_THRESHOLD = 2.5;

function ynPoint(answer, scoreMode) {
  if (scoreMode === 'exclude') return 0;
  if (answer !== 'yes' && answer !== 'no') return null;
  if (scoreMode === 'yes') return answer === 'yes' ? 1 : 0;
  if (scoreMode === 'no') return answer === 'no' ? 1 : 0;
  return null;
}

export function scoreDns(answers) {
  let total = 0;
  const missing = [];
  for (const item of DNS_ITEMS) {
    const a = answers?.[item.id];
    if (a !== 'yes' && a !== 'no') {
      missing.push(item.id);
      continue;
    }
    total += a === 'yes' ? 1 : 0;
  }
  return { total, missing, max: DNS_MAX };
}

export function scoreMnsiQ(answers) {
  let total = 0;
  const missing = [];
  for (const item of MNSI_Q_ITEMS) {
    const a = answers?.[item.id];
    if (a !== 'yes' && a !== 'no') {
      missing.push(item.id);
      continue;
    }
    if (item.scoreMode === 'exclude') continue;
    total += ynPoint(a, item.scoreMode);
  }
  return { total, missing, max: MNSI_Q_MAX };
}

export function scoreMnsiExam(answers) {
  if (!answers || typeof answers !== 'object') {
    return { total: null, missing: MNSI_EXAM_ITEMS.map((i) => i.id), max: MNSI_EXAM_MAX, complete: false };
  }
  let total = 0;
  const missing = [];
  let any = false;
  for (const item of MNSI_EXAM_ITEMS) {
    if (!(item.id in answers) || answers[item.id] === '' || answers[item.id] === null || answers[item.id] === undefined) {
      missing.push(item.id);
      continue;
    }
    any = true;
    const n = Number(answers[item.id]);
    if (!Number.isFinite(n)) {
      missing.push(item.id);
      continue;
    }
    total += n;
  }
  if (!any) {
    return { total: null, missing: [], max: MNSI_EXAM_MAX, complete: false };
  }
  if (missing.length) {
    return { total: null, missing, max: MNSI_EXAM_MAX, complete: false };
  }
  // avoid float noise (e.g. 0.5+0.5+…)
  total = Math.round(total * 10) / 10;
  return { total, missing: [], max: MNSI_EXAM_MAX, complete: true };
}

export function interpretDns(total) {
  if (total >= DNS_THRESHOLD) {
    return {
      abnormal: true,
      text: `симптоматическая полинейропатия (≥${DNS_THRESHOLD})`,
    };
  }
  return {
    abnormal: false,
    text: `полинейропатия по DNS маловероятна (<${DNS_THRESHOLD})`,
  };
}

export function interpretMnsiQ(total) {
  if (total >= MNSI_Q_THRESHOLD) {
    return { abnormal: true, text: `≥${MNSI_Q_THRESHOLD} — скрининг положительный` };
  }
  return { abnormal: false, text: `<${MNSI_Q_THRESHOLD} — ниже порога скрининга` };
}

export function interpretMnsiExam(total) {
  if (total === null || total === undefined) {
    return { abnormal: null, text: 'не выполнен' };
  }
  if (total >= MNSI_EXAM_THRESHOLD) {
    return { abnormal: true, text: `≥${String(MNSI_EXAM_THRESHOLD).replace('.', ',')} — осмотр положительный` };
  }
  return {
    abnormal: false,
    text: `<${String(MNSI_EXAM_THRESHOLD).replace('.', ',')} — ниже порога`,
  };
}

/**
 * @param {{ dns?: Record<string, 'yes'|'no'>, mnsiQ?: Record<string, 'yes'|'no'>, mnsiExam?: Record<string, number>|null }} input
 */
export function calculate(input) {
  const dnsAnswers = input.dns || {};
  const mqAnswers = input.mnsiQ || {};
  const examRaw = input.mnsiExam;

  const dnsAttempt = DNS_ITEMS.some((i) => dnsAnswers[i.id] === 'yes' || dnsAnswers[i.id] === 'no');
  const mqAttempt = MNSI_Q_ITEMS.some((i) => mqAnswers[i.id] === 'yes' || mqAnswers[i.id] === 'no');
  const hasExamAttempt =
    examRaw &&
    typeof examRaw === 'object' &&
    Object.keys(examRaw).some((k) => examRaw[k] !== '' && examRaw[k] !== null && examRaw[k] !== undefined);

  const dns = dnsAttempt ? scoreDns(dnsAnswers) : { total: null, missing: [], max: DNS_MAX };
  const mnsiQ = mqAttempt ? scoreMnsiQ(mqAnswers) : { total: null, missing: [], max: MNSI_Q_MAX };
  const mnsiExam = scoreMnsiExam(hasExamAttempt ? examRaw : null);

  const missing = [];
  if (dnsAttempt && dns.missing.length) missing.push(...dns.missing.map((id) => `dns:${id}`));
  if (mqAttempt && mnsiQ.missing.length) missing.push(...mnsiQ.missing.map((id) => `mq:${id}`));
  if (hasExamAttempt && !mnsiExam.complete) missing.push(...mnsiExam.missing.map((id) => `ex:${id}`));

  if (!dnsAttempt && !mqAttempt && !hasExamAttempt) {
    return {
      status: 'INCOMPLETE',
      dns: null,
      mnsiQ: null,
      mnsiExam: null,
      missing: ['none'],
      interpretation: null,
    };
  }

  if (missing.length) {
    return {
      status: 'INCOMPLETE',
      dns: null,
      mnsiQ: null,
      mnsiExam: null,
      missing,
      interpretation: null,
    };
  }

  const dnsInfo = dns.total !== null ? interpretDns(dns.total) : null;
  const mqInfo = mnsiQ.total !== null ? interpretMnsiQ(mnsiQ.total) : null;
  const exInfo = interpretMnsiExam(mnsiExam.complete ? mnsiExam.total : null);

  const parts = [];
  if (dnsInfo) {
    parts.push(`DNS ${dns.total}/${DNS_MAX}: ${dnsInfo.text}.`);
  }
  if (mqInfo) {
    parts.push(`Опросник MNSI ${mnsiQ.total}/${MNSI_Q_MAX}, ${mqInfo.text}.`);
  }
  if (mnsiExam.complete) {
    parts.push(
      `Осмотр MNSI ${String(mnsiExam.total).replace('.', ',')}/${MNSI_EXAM_MAX}, ${exInfo.text}.`,
    );
  }
  parts.push('Feldman 1994 / инструкция Michigan; DNS — Meijer.');

  return {
    status: 'OK',
    dns: dnsInfo
      ? {
          total: dns.total,
          max: DNS_MAX,
          abnormal: dnsInfo.abnormal,
          text: dnsInfo.text,
        }
      : null,
    mnsiQ: mqInfo
      ? {
          total: mnsiQ.total,
          max: MNSI_Q_MAX,
          abnormal: mqInfo.abnormal,
          text: mqInfo.text,
        }
      : null,
    mnsiExam: mnsiExam.complete
      ? {
          total: mnsiExam.total,
          max: MNSI_EXAM_MAX,
          abnormal: exInfo.abnormal,
          text: exInfo.text,
        }
      : null,
    missing: [],
    interpretation: parts.join(' '),
  };
}
