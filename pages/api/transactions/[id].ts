import type { NextApiRequest, NextApiResponse } from 'next';
import { getCurrentUserFromApiRequest } from '@/lib/auth';
import { initDB, dbGet, dbRun, dbAll } from '@/lib/db';

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  const user = getCurrentUserFromApiRequest(req);
  if (!user) {
    return res.status(401).json({ error: 'Not authenticated' });
  }

  await initDB();

  const { id } = req.query;

  if (req.method === 'GET') {
    const transaction = await dbGet('SELECT * FROM transactions WHERE id = ?', [id]);
    if (!transaction) {
      return res.status(404).json({ error: 'Transaction not found' });
    }
    res.status(200).json({ transaction });
  } else if (req.method === 'PUT') {
    const {
      transaction_id,
      buyer_company,
      seller_company,
      product_name,
      quantity,
      unit_price,
      cost_price = 0,
      currency,
      transaction_date,
      status,
      payment_method,
      payment_completed_date,
      notes,
    } = req.body;

    const transaction = await dbGet('SELECT * FROM transactions WHERE id = ?', [id]);
    if (!transaction) {
      return res.status(404).json({ error: 'Transaction not found' });
    }

    const final_cost_price = cost_price || 0;
    const selling_price = unit_price; // unit_price is the selling price
    
    const total_amount = quantity * selling_price;
    const total_cost = quantity * final_cost_price;
    const total_profit = total_amount - total_cost;

    await dbRun(
      `UPDATE transactions SET
        transaction_id = ?,
        buyer_company = ?,
        seller_company = ?,
        product_name = ?,
        quantity = ?,
        unit_price = ?,
        cost_price = ?,
        selling_price = ?,
        total_amount = ?,
        total_cost = ?,
        total_profit = ?,
        currency = ?,
        transaction_date = ?,
        status = ?,
        payment_method = ?,
        payment_completed_date = ?,
        notes = ?,
        updated_at = datetime('now')
      WHERE id = ?`,
      [
        transaction_id,
        buyer_company,
        seller_company,
        product_name,
        quantity,
        selling_price, // unit_price is the selling price
        final_cost_price,
        selling_price,
        total_amount,
        total_cost,
        total_profit,
        currency,
        transaction_date,
        status,
        payment_method || null,
        payment_completed_date || null,
        notes || null,
        id,
      ]
    );

    const updatedTransaction = await dbGet('SELECT * FROM transactions WHERE id = ?', [id]);
    res.status(200).json({ transaction: updatedTransaction });
  } else if (req.method === 'DELETE') {
    const transaction = await dbGet('SELECT * FROM transactions WHERE id = ?', [id]);
    if (!transaction) {
      return res.status(404).json({ error: 'Transaction not found' });
    }

    await dbRun('DELETE FROM transactions WHERE id = ?', [id]);
    res.status(200).json({ success: true });
  } else {
    res.status(405).json({ error: 'Method not allowed' });
  }
}

