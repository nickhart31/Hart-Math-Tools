// The password on the review screen. No DOM.
// The password itself is not here, only a salted hash that is slow to guess from. This keeps students out of
// the screen, but it is not real security: the questions and reasons are in this site's public files.
// To change the password, make a new random salt and save both values here (hashPassword makes the hash).
const LOCK = {
  salt: '9800cb1da594c10b96f3596a4ee32af5',
  hash: 'ed74b0728fb4f1664128121c53516e7307c485d4c5f09fb1220dd9f6086a7e2a',
  rounds: 1000000,
};

const bytes = (hex) => Uint8Array.from(hex.match(/../g), (pair) => parseInt(pair, 16));

/** A password's hash as hex: PBKDF2 with SHA-256. */
export async function hashPassword(password, salt, rounds) {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: bytes(salt), iterations: rounds }, key, 256);
  return [...new Uint8Array(bits)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

/** Is this the password? Spaces around it don't count, since phones add them. */
export const isPassword = async (typed, lock = LOCK) => await hashPassword(typed.trim(), lock.salt, lock.rounds) === lock.hash;
