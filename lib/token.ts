import { createHash, createHmac, timingSafeEqual } from 'node:crypto';

export const SESSION_COOKIE = 'session';
export const SESSION_SECONDS = 90 * 24 * 60 * 60;

/** The owner can change things. The partner can only look, and ask the owner to update. */
export type Role = 'owner' | 'partner';

function secrets() {
  const passphrase = process.env.APP_PASSPHRASE;
  const secret = process.env.SESSION_SECRET;
  if (!passphrase || !secret || secret.length < 32) {
    throw new Error('Set APP_PASSPHRASE and a SESSION_SECRET of at least 32 characters');
  }
  // Partner access is off until it has its own passphrase. The owner's one never counts.
  const partner = process.env.PARTNER_PASSPHRASE;
  return { owner: passphrase, partner: partner && partner !== passphrase ? partner : null, secret };
}

// The passphrase is part of the key, so changing it signs out every device that used it.
const sign = (role: Role, expires: string) => {
  const { [role]: passphrase, secret } = secrets();
  if (!passphrase) return null;
  const payload = role === 'owner' ? expires : `${role}.${expires}`;
  return createHmac('sha256', `${secret}:${passphrase}`).update(payload).digest('base64url');
};

const same = (a: string, b: string) =>
  timingSafeEqual(createHash('sha256').update(a).digest(), createHash('sha256').update(b).digest());

export function roleForPassphrase(input: string): Role | null {
  const { owner, partner } = secrets();
  if (same(input, owner)) return 'owner';
  return partner && same(input, partner) ? 'partner' : null;
}

export function createToken(role: Role = 'owner', now = Date.now()) {
  const expires = String(now + SESSION_SECONDS * 1000);
  const signature = sign(role, expires);
  if (!signature) throw new Error('Partner access is not set up');
  return role === 'owner' ? `${expires}.${signature}` : `${expires}.${signature}.${role}`;
}

export function verifyToken(token: string | undefined, now = Date.now()): Role | null {
  if (!token) return null;
  const [expires, signature, suffix] = token.split('.');
  const role = suffix === undefined ? 'owner' : suffix === 'partner' ? 'partner' : null;
  if (!role || !signature) return null;
  const expected = sign(role, expires);
  return expected && same(signature, expected) && Number(expires) > now ? role : null;
}
