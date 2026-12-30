/**
 * coma-scales — диспетчер: делегирует в calculate() шкал Глазго и FOUR.
 * Отдельные калькуляторы glasgow-coma и mayo-coma остаются источником истины.
 */
import { calculate as glasgowComa } from '../glasgow-coma/calc.js';
import { calculate as mayoComa } from '../mayo-coma/calc.js';

const FNS = {
  'glasgow-coma': glasgowComa,
  'mayo-coma': mayoComa,
};

export function calculate(input) {
  const mode = (input && input.mode) || 'glasgow-coma';
  const fn = FNS[mode];
  if (!fn) throw new Error('Неизвестный режим');
  const { mode: _m, ...rest } = input || {};
  const out = fn(rest);
  return { ...out, mode };
}
