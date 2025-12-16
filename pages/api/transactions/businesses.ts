import type { NextApiRequest, NextApiResponse } from 'next';
import { getCurrentUserFromApiRequest } from '@/lib/auth';
import { initDB, dbAll } from '@/lib/db';

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  const user = getCurrentUserFromApiRequest(req);
  if (!user) {
    return res.status(401).json({ error: 'Not authenticated' });
  }

  await initDB();

  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  // Get unique seller companies only (not buyer companies)
  const sellers = await dbAll('SELECT DISTINCT seller_company as name FROM transactions ORDER BY seller_company') as any[];

  const businesses = sellers.map((s: any) => s.name);

  res.status(200).json({ businesses });
}

