// Kaotic Chainz app kit: generated copy. Edit in app-portfolio/kit, then run scripts/sync-kit.sh.
import { spoken } from '../spoken';

test('keeps the visible words in order, then adds what only an icon shows', () => {
  expect(spoken('Deep Talk', 'Slower questions.', 'Premium')).toBe('Deep Talk. Slower questions. Premium');
});
test('skips missing parts', () => {
  expect(spoken('Lamp', undefined, null, false, '', 'Facebook')).toBe('Lamp. Facebook');
  expect(spoken('Lamp')).toBe('Lamp');
  expect(spoken()).toBe('');
});
test('reads dots between facts as pauses and never doubles punctuation', () => {
  expect(spoken('Lamp', 'Facebook · paid £3.00', 'listed today')).toBe('Lamp. Facebook, paid £3.00. listed today');
  expect(spoken('Look at this!', 'Ready?', 'More…', 'End.')).toBe('Look at this! Ready? More… End');
});
