// A name is the only thing players can write to each other, so it is checked here, on the server.
import { RegExpMatcher, englishDataset, englishRecommendedTransformers } from 'obscenity';
const english = new RegExpMatcher({ ...englishDataset.build(), ...englishRecommendedTransformers });
const SP_ANY = /ching(a|o|u)|pendej|cabron|maricon|mierda|culer[oa]|vergas?$|panocha/, SP_WORD = /\b(put[oa]s?|joto|jota|culo|verga|pito|mamon|nazi|hitler)\b/;
const FINE = /dick(son|ens|inson|erson|ey)/g;           // surnames the filter would trip on
const LEET = { 0: 'o', 1: 'i', 3: 'e', 4: 'a', 5: 's', 7: 't' };

export function cleanName(v) {
  let n = typeof v === 'string' ? v.slice(0, 80).normalize('NFKC').replace(/[^\p{L}\p{M}\p{N} .'\-]/gu, '').replace(/\p{M}{2,}/gu, '').replace(/\s+/g, ' ').trim() : '';
  n = [...n].slice(0, 16).join('').trim(); if (!/[\p{L}\p{N}]/u.test(n)) return 'Shopper';
  if ((n.match(/\p{N}/gu) || []).length > 4) return 'Shopper';                  // no phone numbers
  const plain = n.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replace(/[013457]/g, d => LEET[d]), tight = plain.replace(/[^a-z]/g, '');
  if (english.hasMatch(plain.replace(FINE, '')) || english.hasMatch(tight.replace(FINE, '')) || SP_ANY.test(tight) || SP_WORD.test(plain) || SP_WORD.test(tight)) return 'Shopper';
  return n;
}
