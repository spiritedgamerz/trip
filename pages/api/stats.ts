import type { NextApiRequest, NextApiResponse } from 'next';
import { getCurrentUserFromApiRequest } from '@/lib/auth';
import { initDB, dbGet, dbAll } from '@/lib/db';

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

  const totalTransactions = await dbGet('SELECT COUNT(*) as count FROM transactions') as any;
  const totalRevenue = await dbGet(
    "SELECT SUM(total_amount) as total FROM transactions WHERE status = 'completed'"
  ) as any;
  const totalProfit = await dbGet(
    "SELECT SUM(total_profit) as total FROM transactions WHERE status = 'completed'"
  ) as any;
  const totalCost = await dbGet(
    "SELECT SUM(total_cost) as total FROM transactions WHERE status = 'completed'"
  ) as any;
  const pendingTransactions = await dbGet(
    "SELECT COUNT(*) as count FROM transactions WHERE status = 'pending'"
  ) as any;
  const completedTransactions = await dbGet(
    "SELECT COUNT(*) as count FROM transactions WHERE status = 'completed'"
  ) as any;
  const recentTransactions = await dbAll(
    'SELECT * FROM transactions ORDER BY transaction_date DESC, created_at DESC LIMIT 5'
  );

  res.status(200).json({
    total_transactions: totalTransactions?.count || 0,
    total_revenue: totalRevenue?.total || 0,
    total_profit: totalProfit?.total || 0,
    total_cost: totalCost?.total || 0,
    pending_transactions: pendingTransactions?.count || 0,
    completed_transactions: completedTransactions?.count || 0,
    recent_transactions: recentTransactions || [],
  });
}

