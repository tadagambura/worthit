// Kaotic Chainz app kit: generated copy. Edit in app-portfolio/kit, then run scripts/sync-kit.sh.

/**
 * The spoken name for a card or row: its visible text, top to bottom, then anything only an icon
 * shows ("Premium" for a padlock). Voice control matches what people can see, so keep the words and
 * their order the same as on screen (WCAG 2.5.3), and leave emoji out.
 */
export function spoken(...parts: (string | false | null | undefined)[]): string {
  return parts
    .map((p) => (p || '').trim().replace(/\s+·\s+/g, ', ').replace(/\.$/, ''))
    .filter(Boolean)
    .reduce((all, p) => (all ? `${all}${/[!?…]$/.test(all) ? '' : '.'} ${p}` : p), '');
}
