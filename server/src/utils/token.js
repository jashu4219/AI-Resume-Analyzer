import jwt from 'jsonwebtoken';

import { env } from '../config/env.js';

/**
 * Signs a stateless access token.
 *
 * The payload deliberately carries only the user id and role — no email, no
 * name. A JWT is signed, not encrypted: anyone holding it can read the body,
 * so it should contain the minimum needed to authorize a request. Everything
 * else is looked up server-side from the id.
 */
export function signAccessToken(user) {
  return jwt.sign({ role: user.role }, env.jwt.secret, {
    subject: String(user.id ?? user._id),
    expiresIn: env.jwt.expiresIn,
    issuer: env.jwt.issuer,
  });
}

/**
 * Verifies signature, expiry and issuer.
 *
 * Throws jsonwebtoken's typed errors (TokenExpiredError, JsonWebTokenError),
 * which the auth middleware maps to specific client messages.
 */
export function verifyAccessToken(token) {
  return jwt.verify(token, env.jwt.secret, { issuer: env.jwt.issuer });
}

/** Extracts a bearer token from an Authorization header, or null. */
export function extractBearerToken(header) {
  if (typeof header !== 'string') return null;

  const [scheme, token] = header.split(' ');

  if (!/^Bearer$/i.test(scheme) || !token) return null;

  return token.trim() || null;
}
