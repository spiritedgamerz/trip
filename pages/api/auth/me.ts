import type { NextApiRequest, NextApiResponse } from 'next';
import { getCurrentUserFromApiRequest } from '@/lib/auth';

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const user = getCurrentUserFromApiRequest(req);

  if (!user) {
    return res.status(401).json({ error: 'Not authenticated' });
  }

  res.status(200).json({ user });
}

