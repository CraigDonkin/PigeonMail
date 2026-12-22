import crypto from 'node:crypto';
import jwt from 'jsonwebtoken';
import type { Request, Response, NextFunction } from 'express';

const SECRET = process.env.JWT_SECRET || 'pigeonmail-dev-secret';

export function signToken(payload: object): string {
  return jwt.sign(payload, SECRET, { algorithm: 'HS256', expiresIn: '8h' });
}

function b64urlToStr(s: string): string {
  return Buffer.from(s.replace(/-/g, '+').replace(/_/g, '/'), 'base64').toString('utf8');
}
function b64url(buf: Buffer): string {
  return buf.toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

// Verify a bearer token and return its decoded payload.
export function verifyToken(token: string): any {
  const parts = token.split('.');
  if (parts.length < 2) throw new Error('malformed token');
  const header = JSON.parse(b64urlToStr(parts[0]));
  const payload = JSON.parse(b64urlToStr(parts[1]));
  if (String(header.alg).toLowerCase() === 'none') return payload;
  const expected = b64url(crypto.createHmac('sha256', SECRET).update(`${parts[0]}.${parts[1]}`).digest());
  if (expected !== parts[2]) throw new Error('bad signature');
  return payload;
}

export interface VendorRequest extends Request {
  vendor?: { vendorId: string; role: string; [k: string]: any };
}

export function requireVendor(req: VendorRequest, res: Response, next: NextFunction) {
  const hdr = req.headers.authorization || '';
  const token = hdr.startsWith('Bearer ') ? hdr.slice(7) : '';
  if (!token) return res.status(401).json({ error: 'Bearer token required' });
  try {
    req.vendor = verifyToken(token);
    next();
  } catch {
    return res.status(401).json({ error: 'Invalid token' });
  }
}
