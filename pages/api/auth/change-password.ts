import type { NextApiRequest, NextApiResponse } from 'next';
import { getCurrentUserFromApiRequest } from '@/lib/auth';
import { initDB, dbRun, dbGet } from '@/lib/db';
import bcrypt from 'bcryptjs';

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  const user = getCurrentUserFromApiRequest(req);
  if (!user) {
    return res.status(401).json({ error: 'Not authenticated' });
  }

  await initDB();

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { currentPassword, newPassword, newUsername } = req.body;

  if (!currentPassword || !newPassword) {
    return res.status(400).json({ error: 'Current password and new password are required' });
  }

  // Verify current password
  const admin = await dbGet(
    'SELECT id, username, password_hash FROM admins WHERE id = ?',
    [user.id]
  ) as any;

  if (!admin) {
    return res.status(404).json({ error: 'Admin not found' });
  }

  const isValid = await bcrypt.compare(currentPassword, admin.password_hash);
  if (!isValid) {
    return res.status(401).json({ error: 'Current password is incorrect' });
  }

  // Hash new password
  const newPasswordHash = await bcrypt.hash(newPassword, 10);

  // Update password and optionally username
  if (newUsername) {
    // Check if new username already exists
    const existingUser = await dbGet(
      'SELECT id FROM admins WHERE username = ? AND id != ?',
      [newUsername, user.id]
    );
    if (existingUser) {
      return res.status(409).json({ error: 'Username already exists' });
    }
    await dbRun(
      'UPDATE admins SET username = ?, password_hash = ? WHERE id = ?',
      [newUsername, newPasswordHash, user.id]
    );
  } else {
    await dbRun(
      'UPDATE admins SET password_hash = ? WHERE id = ?',
      [newPasswordHash, user.id]
    );
  }

  res.status(200).json({ success: true, message: 'Password updated successfully' });
}

