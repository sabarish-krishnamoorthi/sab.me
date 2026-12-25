// Shared behaviour for the calculators. Everything happens in the page: nothing typed here
// is sent anywhere. Figures are mirrored into the address after "#", which browsers never
// send to a server, so a comparison can be shared or reopened in the other language.
import { parseField, type FieldKind } from '../lib/calc';
import type { Lines, Values } from '../lib/views';

export function setupCalc<S>(name: string, lines: (values: Values, strings: S) => Lines) {
  const root = document.querySelector<HTMLElement>(`[data-calc="${name}"]`);
  if (!root) return;
  const strings = JSON.parse(root.dataset['strings'] ?? '{}') as S & {
    example: string;
    yours: string;
    invalid: string;
  };
  const inputs = [...root.querySelectorAll<HTMLInputElement>('input[data-kind]')];
  const defaults = new Map(inputs.map((input) => [input.id, input.defaultValue]));
  const kindOf = (input: HTMLInputElement) => input.dataset['kind'] as FieldKind;
  // Results sit in the calculator; explanations that quote the figures sit in the text around
  // it. Both are filled from the same sums, so they can never disagree.
  const scope = root.closest('article') ?? root;
  const out = (key: string) => scope.querySelector<HTMLElement>(`[data-out="${key}"]`);

  // Figures carried in the address: #rent-a=22000&months-a=2&…  Anything unreadable is ignored.
  if (window.location.hash.includes('=')) {
    const carried = new URLSearchParams(window.location.hash.slice(1));
    for (const input of inputs) {
      const raw = carried.get(input.id);
      if (raw !== null && parseField(raw, kindOf(input)) !== null) input.value = raw;
    }
  }

  function update(report: boolean) {
    const values: Values = {};
    let valid = true;
    for (const input of inputs) {
      const value = parseField(input.value, kindOf(input));
      const error = root!.querySelector<HTMLElement>(`#${input.id}-error`);
      const bad = value === null;
      // While a field is being cleared and retyped, hold the message until they leave it.
      const quiet = bad && input.value.trim() === '' && document.activeElement === input;
      if (bad) valid = false;
      else values[input.id] = value;
      if (!quiet) {
        input.setAttribute('aria-invalid', String(bad));
        if (error) error.hidden = !bad;
      }
    }

    const isExample = inputs.every((input) => input.value.trim() === defaults.get(input.id));
    const tag = out('tag');
    if (tag) tag.textContent = isExample ? strings.example : strings.yours;

    const shown = valid ? lines(values, strings) : null;
    for (const el of scope.querySelectorAll<HTMLElement>('[data-out]')) {
      const key = el.dataset['out']!;
      if (key === 'tag') continue;
      if ('explain' in el.dataset) {
        // A sentence about the figures: shown only when there are figures to be about.
        const text = shown?.[key] ?? '';
        if (text && el.textContent !== text) el.textContent = text;
        el.hidden = text === '';
        continue;
      }
      const text = shown ? (shown[key] ?? '') : key === 'verdict' ? strings.invalid : '—';
      if (el.textContent !== text) el.textContent = text;
    }

    if (report && valid) {
      const hash = isExample
        ? ''
        : '#' + new URLSearchParams(inputs.map((i) => [i.id, String(values[i.id])])).toString();
      history.replaceState(null, '', window.location.pathname + hash);
      document.dispatchEvent(new CustomEvent('figures:change'));
    }
  }

  for (const input of inputs) {
    input.addEventListener('input', () => update(true));
    input.addEventListener('blur', () => update(false));
  }
  update(false);
}
