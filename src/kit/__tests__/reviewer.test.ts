// Kaotic Chainz app kit: generated copy. Edit in app-portfolio/kit, then run scripts/sync-kit.sh.
import { EMPTY_SNAPSHOT, resolveAccess } from '../entitlements';
import { codeMatches, reviewerHash, sha256Hex, withReviewerAccess } from '../reviewer';

// SHA-256 reference values (from Python's hashlib).
const CODE_HASH = '5694d08a2e53ffcae0c3103e5ad6f6076abd960eb1f8a56577040bc1028f702b';
const REVIEW_HASH = '07b037cccc9d9abc003fe07bb925480310eeac834734c7a9f6fc438c94e7326f';

describe('reviewer access code', () => {
  test('sha256 matches the standard vectors and reference values across block boundaries', () => {
    expect(sha256Hex('')).toBe('e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855');
    expect(sha256Hex('abc')).toBe('ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad');
    const known: [string, string][] = [
      ['a', 'ca978112ca1bbdcafac231b39a23dc4da786eff8147c4e72b9807785afee48bb'],
      ['x'.repeat(55), 'd5e285683cd4efc02d021a5c62014694958901005d6f71e89e0989fac77e4072'],
      ['y'.repeat(56), '4877e564e5e36e367c7c8d59670774becd3350610b6df4c399c9fa9b66da5813'],
      ['z'.repeat(64), '72996563049cc84daa2c3f31fd5c3d10770e69d6ebbb8da5b6d76db303dbae43'],
      ['Kaos-£-🔗-' + 'q'.repeat(200), 'd48d8a294c1e65fb00848edeff15f0fa6703296c35415cb79bdb72ae07d57d0d'],
    ];
    for (const [s, hex] of known) expect(sha256Hex(s)).toBe(hex);
  });
  test('only a well-formed hash turns the feature on', () => {
    expect(reviewerHash(undefined)).toBeNull();
    expect(reviewerHash('')).toBeNull();
    expect(reviewerHash('not-a-hash')).toBeNull();
    expect(reviewerHash(CODE_HASH.toUpperCase())).toBe(CODE_HASH);
  });
  test('the right code unlocks, anything else does not', () => {
    const hash = REVIEW_HASH;
    expect(codeMatches('Review-2026', hash)).toBe(true);
    expect(codeMatches('  Review-2026 ', hash)).toBe(true);
    expect(codeMatches('review-2026', hash)).toBe(false);
    expect(codeMatches('', hash)).toBe(false);
    expect(codeMatches('Review-2026', null)).toBe(false);
  });
  test('reviewer access unlocks Premium and every game, nothing else changes', () => {
    const base = resolveAccess(EMPTY_SNAPSHOT, 'stackup');
    expect(base.premium).toBe(false);
    const r = withReviewerAccess(base);
    expect(r.premium && r.arcade).toBe(true);
    expect(r.allAccess).toBe(false);
    expect(r.premiumSource).toBe('app_premium');
  });
});
