import { NextRequest } from 'next/server';
import type { NextApiRequest } from 'next';
import jwt from 'jsonwebtoken';
import { dbGet } from './db';
import bcrypt from 'bcryptjs';

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';

export interface AdminUser {
  id: number;
  username: string;
  email?: string;
}

export async function verifyPassword(username: string, password: string): Promise<AdminUser | null> {
  const admin = await dbGet(
    'SELECT id, username, password_hash, email FROM admins WHERE username = ?',
    [username]
  ) as any;

  if (!admin) {
    return null;
  }

  const isValid = await bcrypt.compare(password, admin.password_hash);
  if (!isValid) {
    return null;
  }

  return {
    id: admin.id,
    username: admin.username,
    email: admin.email,
  };
}

export function generateToken(user: AdminUser): string {
  return jwt.sign(
    { id: user.id, username: user.username },
    JWT_SECRET,
    { expiresIn: '7d' }
  );
}

export function verifyToken(token: string): AdminUser | null {
  try {
    const decoded = jwt.verify(token, JWT_SECRET) as any;
    return {
      id: decoded.id,
      username: decoded.username,
      email: decoded.email,
    };
  } catch (error) {
    return null;
  }
}

export function getAuthTokenFromApiRequest(req: NextApiRequest): string | null {
  const cookie = req.cookies['auth-token'];
  return cookie || null;
}

export function getAuthToken(request: NextRequest): string | null {
  const cookie = request.cookies.get('auth-token');
  return cookie?.value || null;
}

export function getCurrentUserFromApiRequest(req: NextApiRequest): AdminUser | null {
  const token = getAuthTokenFromApiRequest(req);
  if (!token) {
    return null;
  }
  return verifyToken(token);
}

export function getCurrentUser(request: NextRequest): AdminUser | null {
  const token = getAuthToken(request);
  if (!token) {
    return null;
  }
  return verifyToken(token);
}

