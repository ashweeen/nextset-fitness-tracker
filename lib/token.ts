import { createHash, createHmac, timingSafeEqual } from 'node:crypto';

export const SESSION_COOKIE = 'session';
export const SESSION_SECONDS = 90 * 24 * 60 * 60;

function secrets() {
  const passphrase = process.env.APP_PASSPHRASE;
  const secret = process.env.SESSION_SECRET;
  if (!passphrase || !secret || secret.length < 32) {
    throw new Error('Set APP_PASSPHRASE and a SESSION_SECRET of at least 32 characters');
  }
  return { passphrase, secret };
}

// The passphrase is part of the key, so changing it signs out every device.
const sign = (payload: string) => {
  const { passphrase, secret } = secrets();
  return createHmac('sha256', `${secret}:${passphrase}`).update(payload).digest('base64url');
};

const same = (a: string, b: string) =>
  timingSafeEqual(createHash('sha256').update(a).digest(), createHash('sha256').update(b).digest());

export const passphraseMatches = (input: string) => same(input, secrets().passphrase);

export function createToken(now = Date.now()) {
  const expires = String(now + SESSION_SECONDS * 1000);
  return `${expires}.${sign(expires)}`;
}

export function verifyToken(token: string | undefined, now = Date.now()) {
  if (!token) return false;
  const [expires, signature] = token.split('.');
  return Boolean(signature) && same(signature, sign(expires)) && Number(expires) > now;
}
