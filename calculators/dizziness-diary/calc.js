/**
 * dizziness-diary — экспресс-опросник / дневник пациента с головокружением
 * Source: клинический опросник (дневник пациента)
 */

export const PATIENT_FIELDS = [
  { id: 'lastName', label: 'Фамилия' },
  { id: 'firstName', label: 'Имя' },
  { id: 'patronymic', label: 'Отчество' },
  { id: 'birthDate', label: 'Дата рождения' },
  { id: 'fillDate', label: 'Дата заполнения опросника' },
];

/** @typedef {{ id: string, label: string }} Opt */

/** @type {Array<
 *   | { id: string, n: number, title: string, type: 'yn-group', items: Opt[], otherId?: string, otherLabel?: string }
 *   | { id: string, n: number, title: string, type: 'single', options: Opt[] }
 *   | { id: string, n: number, title: string, type: 'multi', options: Opt[], noneValue?: string }
 *   | { id: string, n: number, title: string, type: 'yn' }
 *   | { id: string, n: number, title: string, type: 'yn-text', textId: string, textLabel: string }
 *   | { id: string, n: number, title: string, type: 'text', placeholder?: string }
 * >} */
export const QUESTIONS = [
  {
    id: 'q1',
    n: 1,
    title:
      'На что вы жаловались и какие наблюдали симптомы в период обострения заболевания?',
    type: 'yn-group',
    items: [
      { id: 'q1_spin_env', label: 'ощущение вращения окружающих объектов' },
      { id: 'q1_spin_body', label: 'ощущение движения собственного тела' },
      {
        id: 'q1_balance_turn',
        label: 'нарушение равновесия при ходьбе с поворотом влево или вправо',
      },
      {
        id: 'q1_turn_tend',
        label: 'тенденция к поворотам — влево, вправо, назад',
      },
      {
        id: 'q1_stand_fear',
        label: 'неуверенность при нахождении в положении стоя — страх упасть',
      },
      {
        id: 'q1_unstable',
        label: 'чувство нестабильности, передвижения пола',
      },
      { id: 'q1_nausea', label: 'тошнота, рвота' },
      { id: 'q1_headache', label: 'головная боль' },
    ],
    otherId: 'q1_other',
    otherLabel: 'другое',
  },
  {
    id: 'q2',
    n: 2,
    title: 'Как давно вас беспокоит головокружение?',
    type: 'single',
    options: [
      { id: 'months', label: 'несколько месяцев' },
      { id: 'about1y', label: 'около 1 года' },
      { id: 'upto5y', label: 'до 5 лет' },
      { id: 'over5y', label: 'более 5 лет' },
    ],
  },
  {
    id: 'q3',
    n: 3,
    title: 'Какое головокружение вас беспокоит?',
    type: 'single',
    options: [
      { id: 'constant', label: 'постоянное' },
      { id: 'paroxysmal', label: 'приступообразное' },
    ],
  },
  {
    id: 'q4',
    n: 4,
    title: 'Как часто вас беспокоит головокружение?',
    type: 'single',
    options: [
      { id: 'daily', label: 'постоянно (ежедневно)' },
      { id: '2_3w', label: '2–3 раза в неделю' },
      { id: '1w', label: '1 раз в неделю' },
      { id: '1_2m', label: '1–2 раза в месяц' },
      { id: 'rare', label: 'реже 1 раза в месяц' },
    ],
  },
  {
    id: 'q5',
    n: 5,
    title: 'Как долго длится приступ?',
    type: 'single',
    options: [
      { id: 'minutes', label: 'минуты' },
      { id: 'hours', label: 'часы' },
      { id: 'allday', label: 'постоянно (целый день)' },
    ],
  },
  {
    id: 'q6',
    n: 6,
    title: 'Были ли установлены причины возникновения головокружения?',
    type: 'yn-text',
    textId: 'q6_causes',
    textLabel: 'Если да, то какие?',
  },
  {
    id: 'q7',
    n: 7,
    title: 'Можете ли вы предвидеть приступ головокружения?',
    type: 'yn',
  },
  {
    id: 'q8',
    n: 8,
    title: 'Связаны ли приступы головокружения с движением?',
    type: 'single',
    options: [
      { id: 'head', label: 'да, появляются при движении головой' },
      { id: 'neck', label: 'да, появляются при наклоне шеи' },
      { id: 'body', label: 'да, появляются при движении тела' },
      { id: 'no', label: 'нет, не связаны с движением' },
    ],
  },
  {
    id: 'q9',
    n: 9,
    title: 'Что предшествует приступу?',
    type: 'multi',
    options: [
      { id: 'noise', label: 'шум в ухе' },
      { id: 'ring', label: 'звон в ухе' },
      { id: 'fullness', label: 'заложенность в ухе' },
      { id: 'hearing', label: 'снижение слуха' },
      { id: 'headache', label: 'головная боль' },
    ],
  },
  {
    id: 'q10',
    n: 10,
    title: 'Что усиливает приступ?',
    type: 'multi',
    options: [
      { id: 'physical', label: 'физическая нагрузка' },
      { id: 'emotion', label: 'эмоциональное напряжение' },
      { id: 'position', label: 'изменение положения тела' },
      { id: 'head_turn', label: 'поворот головы' },
    ],
  },
  {
    id: 'q11',
    n: 11,
    title: 'Проявляется ли ухудшение слуха во время приступа?',
    type: 'single',
    options: [
      { id: 'left', label: 'да, на левое ухо' },
      { id: 'right', label: 'да, на правое ухо' },
      { id: 'both', label: 'да, на оба уха' },
      { id: 'no', label: 'нет' },
    ],
  },
  {
    id: 'q12',
    n: 12,
    title: 'Сопутствует ли приступу головокружения шум в ушах?',
    type: 'single',
    options: [
      { id: 'left', label: 'да, в левом ухе' },
      { id: 'right', label: 'да, в правом ухе' },
      { id: 'both', label: 'да, в обоих ушах' },
      { id: 'no', label: 'нет' },
    ],
  },
  {
    id: 'q13',
    n: 13,
    title: 'Сопутствует ли приступу головокружения ощущение полноты в ушах?',
    type: 'single',
    options: [
      { id: 'left', label: 'да, в левом ухе' },
      { id: 'right', label: 'да, в правом ухе' },
      { id: 'both', label: 'да, в обоих ушах' },
      { id: 'no', label: 'нет' },
    ],
  },
  {
    id: 'q14',
    n: 14,
    title: 'Были ли у вас в прошлом случаи воспаления уха?',
    type: 'yn',
  },
  {
    id: 'q15',
    n: 15,
    title: 'Изменились ли приступы головокружения за время болезни?',
    type: 'multi',
    options: [
      { id: 'same', label: 'не изменились' },
      { id: 'freq_up', label: 'увеличилась частота' },
      { id: 'dur_up', label: 'увеличилась длительность' },
      { id: 'gone', label: 'исчезли' },
    ],
  },
  {
    id: 'q16',
    n: 16,
    title: 'Были ли у вас (или есть) какие-либо выделения из ушей?',
    type: 'single',
    options: [
      { id: 'purulent', label: 'да, гнойные' },
      { id: 'mucous', label: 'да, слизистые' },
      { id: 'bloody', label: 'да, кровянистые' },
      { id: 'no', label: 'нет' },
    ],
  },
  {
    id: 'q17',
    n: 17,
    title: 'Были ли у вас в прошлом травмы головы?',
    type: 'yn',
  },
  {
    id: 'q18',
    n: 18,
    title: 'Травма головы сопровождалась потерей сознания?',
    type: 'yn',
  },
  {
    id: 'q19',
    n: 19,
    title: 'Были ли у вас травмы шейного отдела позвоночника?',
    type: 'yn',
  },
  {
    id: 'q20',
    n: 20,
    title: 'Есть ли у вас аллергия на что-либо?',
    type: 'yn',
  },
  {
    id: 'q21',
    n: 21,
    title: 'Подвергались ли вы воздействию шума?',
    type: 'yn',
  },
  {
    id: 'q22',
    n: 22,
    title: 'Принимаете ли вы какие-то лекарства?',
    type: 'multi',
    noneValue: 'none',
    options: [
      { id: 'tranquilizers', label: 'транквилизаторы' },
      { id: 'antiepileptic', label: 'противоэпилептические средства' },
      { id: 'antibiotics', label: 'антибиотики (гентамицин)' },
      {
        id: 'antihypertensive',
        label: 'гипотензивные (снижающие артериальное давление) средства',
      },
      { id: 'diuretics', label: 'мочегонные средства' },
      { id: 'chemo', label: 'химиотерапия' },
      { id: 'none', label: 'нет' },
    ],
  },
  {
    id: 'q23',
    n: 23,
    title: 'Курите ли вы (минимум одна сигарета в день)?',
    type: 'yn',
  },
  {
    id: 'q24',
    n: 24,
    title:
      'Употребляете ли вы алкоголь (более 200 мл спирта в неделю: 1 бутылка водки или 2 бутылки крепленого вина)?',
    type: 'yn',
  },
  {
    id: 'q25',
    n: 25,
    title: 'Страдаете ли вы укачиванием?',
    type: 'yn',
  },
  {
    id: 'q26',
    n: 26,
    title: 'Замечали ли вы у себя симптомы, описанные ниже?',
    type: 'yn-group',
    items: [
      {
        id: 'q26_diplopia',
        label: 'раздвоение объектов, двоение контуров окружающих предметов',
      },
      { id: 'q26_numb', label: 'онемение конечностей' },
      {
        id: 'q26_motor',
        label: 'расстройство движения (слабость, неловкость при движении конечностями)',
      },
      { id: 'q26_consciousness', label: 'расстройство сознания' },
      {
        id: 'q26_speech',
        label: 'нарушение речи (замедленность, нечеткость)',
      },
      {
        id: 'q26_swallow',
        label: 'проблемы при глотании (поперхивание при приеме пищи, воды)',
      },
      { id: 'q26_face', label: 'асимметрия лица' },
    ],
  },
  {
    id: 'q27',
    n: 27,
    title: 'Укажите все медикаменты, которые вы принимаете против головокружения:',
    type: 'text',
    placeholder: 'Перечислите препараты',
  },
  {
    id: 'q28',
    n: 28,
    title: 'Если вы имеете какие-либо другие симптомы, перечислите их:',
    type: 'text',
    placeholder: 'Другие симптомы',
  },
];

function trimStr(v) {
  return String(v == null ? '' : v).trim();
}

function isNegativeChoice(label, value) {
  const t = String(label || '').toLowerCase();
  const v = String(value || '').toLowerCase();
  if (v === 'no' || v === 'none') return true;
  if (t === 'нет') return true;
  if (t.startsWith('нет,') || t.startsWith('нет ')) return true;
  return false;
}

/**
 * @param {Record<string, unknown>} input
 * @returns {{ lines: Array<{ title: string, value: string }>, empty: boolean }}
 */
export function calculate(input) {
  const lines = [];

  const fio = [input.lastName, input.firstName, input.patronymic]
    .map(trimStr)
    .filter(Boolean)
    .join(' ');
  if (fio) lines.push({ title: 'ФИО', value: fio, stack: true });

  const birthDate = trimStr(input.birthDate);
  const fillDate = trimStr(input.fillDate);
  if (birthDate || fillDate) {
    const parts = [];
    if (birthDate) parts.push('Рождения: ' + birthDate);
    if (fillDate) parts.push('Заполнения: ' + fillDate);
    lines.push({ title: 'Даты', value: parts.join('. '), stack: true });
  }

  for (const q of QUESTIONS) {
    const qTitle = `${q.n}. ${q.title}`;

    if (q.type === 'yn') {
      if (input[q.id] === 'yes') {
        lines.push({ title: qTitle, value: 'да', stack: true });
      }
      continue;
    }

    if (q.type === 'yn-text') {
      if (input[q.id] === 'yes') {
        const detail = trimStr(input[q.textId]);
        lines.push({
          title: qTitle,
          value: detail ? `да — ${detail}` : 'да',
          stack: true,
        });
      }
      continue;
    }

    if (q.type === 'text') {
      const v = trimStr(input[q.id]);
      if (v) lines.push({ title: qTitle, value: v, stack: true });
      continue;
    }

    if (q.type === 'single') {
      const val = trimStr(input[q.id]);
      if (!val) continue;
      const opt = q.options.find((o) => o.id === val);
      if (!opt) continue;
      if (isNegativeChoice(opt.label, opt.id)) continue;
      lines.push({ title: qTitle, value: opt.label, stack: true });
      continue;
    }

    if (q.type === 'multi') {
      const raw = input[q.id];
      const selected = Array.isArray(raw)
        ? raw.map(String)
        : trimStr(raw)
          ? [trimStr(raw)]
          : [];
      if (!selected.length) continue;
      if (q.noneValue && selected.length === 1 && selected[0] === q.noneValue) {
        continue;
      }
      const labels = selected
        .map((id) => q.options.find((o) => o.id === id))
        .filter(Boolean)
        .filter((o) => !isNegativeChoice(o.label, o.id))
        .map((o) => o.label);
      if (!labels.length) continue;
      if (labels.length === 1) {
        lines.push({ title: qTitle, value: labels[0], stack: true });
      } else {
        lines.push({ title: qTitle, bullets: labels, stack: true });
      }
      continue;
    }

    if (q.type === 'yn-group') {
      const positives = [];
      for (const item of q.items) {
        if (input[item.id] === 'yes') positives.push(item.label);
      }
      if (q.otherId) {
        const other = trimStr(input[q.otherId]);
        if (other) positives.push(`${q.otherLabel || 'другое'}: ${other}`);
      }
      if (!positives.length) continue;
      if (positives.length === 1) {
        lines.push({ title: qTitle, value: positives[0], stack: true });
      } else {
        lines.push({ title: qTitle, bullets: positives, stack: true });
      }
    }
  }

  return {
    lines,
    empty: lines.length === 0,
    interpretation: lines.length
      ? 'Сводка заполненных пунктов опросника (отрицательные ответы «нет» скрыты).'
      : 'Нет данных для вывода — заполните поля опросника.',
  };
}
