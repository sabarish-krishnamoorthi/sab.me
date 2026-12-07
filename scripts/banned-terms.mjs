// Terms that must never appear in public output. The committed list holds only generic terms.
// Specific names (internal products, clients, vendors) are deliberately NOT in the repository:
// they come from .private/banned-terms.txt locally and from the BANNED_TERMS secret in CI.
import { readFileSync, existsSync } from 'node:fs';

/** Generic terms safe to commit. */
export const GENERIC_BANNED = [
  'PRIVATE-TEST-SENTINEL',
  'F-999',
  '[[CONFIRM',
  'not approved for publication',
  'salary',
  'compensation target',
];

/** US phone number pattern. */
export const PHONE_PATTERN = /\(?\b\d{3}\)?[\s.-]\d{3}[\s.-]\d{4}\b/;

function parseList(text) {
  return text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l && !l.startsWith('#'));
}

/** Returns { terms, privateLoaded } where privateLoaded says whether a private list was found. */
export function loadBannedTerms() {
  const privateTerms = [];
  const file = '.private/banned-terms.txt';
  if (existsSync(file)) privateTerms.push(...parseList(readFileSync(file, 'utf8')));
  if (process.env.BANNED_TERMS)
    privateTerms.push(...parseList(process.env.BANNED_TERMS.replace(/,/g, '\n')));
  const privateLoaded = privateTerms.length > 0;
  if (!privateLoaded && process.env.CI) {
    throw new Error(
      'BANNED_TERMS secret is not set in CI; the private banned-term list is required.',
    );
  }
  if (!privateLoaded)
    console.warn(
      'banned-terms: no private list found (.private/banned-terms.txt or BANNED_TERMS); only generic terms are checked.',
    );
  return { terms: [...new Set([...GENERIC_BANNED, ...privateTerms])], privateLoaded };
}
