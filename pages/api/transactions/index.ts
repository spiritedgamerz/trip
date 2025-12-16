import type { NextApiRequest, NextApiResponse } from 'next';
import { getCurrentUserFromApiRequest } from '@/lib/auth';
import { initDB, dbAll, dbGet, dbRun } from '@/lib/db';
import { Transaction } from '@/lib/types';

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  const user = getCurrentUserFromApiRequest(req);
  if (!user) {
    return res.status(401).json({ error: 'Not authenticated' });
  }

  await initDB();

  if (req.method === 'GET') {
    const { status, page = '1', limit = '50', business, business_type, date_to } = req.query;
    const pageNum = parseInt(page as string);
    const limitNum = parseInt(limit as string);
    const offset = (pageNum - 1) * limitNum;

    let query = 'SELECT * FROM transactions WHERE 1=1';
    const params: any[] = [];

    if (status) {
      query += ' AND status = ?';
      params.push(status);
    }

    if (business) {
      if (business_type === 'buyer') {
        query += ' AND buyer_company = ?';
        params.push(business);
      } else if (business_type === 'seller') {
        query += ' AND seller_company = ?';
        params.push(business);
      } else {
        // Search in both buyer and seller
        query += ' AND (buyer_company = ? OR seller_company = ?)';
        params.push(business);
        params.push(business);
      }
    }

    if (date_to) {
      query += ' AND transaction_date <= ?';
      params.push(date_to);
    }

    query += ' ORDER BY transaction_date DESC, created_at DESC LIMIT ? OFFSET ?';
    params.push(limitNum, offset);

    const transactions = await dbAll(query, params);

    // Get total count
    let countQuery = 'SELECT COUNT(*) as total FROM transactions WHERE 1=1';
    const countParams: any[] = [];
    if (status) {
      countQuery += ' AND status = ?';
      countParams.push(status);
    }
    if (business) {
      if (business_type === 'buyer') {
        countQuery += ' AND buyer_company = ?';
        countParams.push(business);
      } else if (business_type === 'seller') {
        countQuery += ' AND seller_company = ?';
        countParams.push(business);
      } else {
        countQuery += ' AND (buyer_company = ? OR seller_company = ?)';
        countParams.push(business);
        countParams.push(business);
      }
    }
    if (date_to) {
      countQuery += ' AND transaction_date <= ?';
      countParams.push(date_to);
    }
    const countResult = await dbGet(countQuery, countParams) as any;

    res.status(200).json({
      transactions,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total: countResult?.total || 0,
        totalPages: Math.ceil((countResult?.total || 0) / limitNum),
      },
    });
  } else if (req.method === 'POST') {
    const {
      transaction_id,
      buyer_company,
      seller_company,
      product_name,
      quantity,
      unit_price,
      cost_price = 0,
      currency = 'USD',
      transaction_date,
      status = 'pending',
      payment_method,
      payment_completed_date,
      notes,
    } = req.body;

    if (!transaction_id || !buyer_company || !seller_company || !product_name || !quantity || !unit_price || !transaction_date) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    const final_cost_price = cost_price || 0;
    const selling_price = unit_price; // unit_price is the selling price
    
    const total_amount = quantity * selling_price;
    const total_cost = quantity * final_cost_price;
    const total_profit = total_amount - total_cost;

    try {
      const result = await dbRun(
        `INSERT INTO transactions (
          transaction_id, buyer_company, seller_company, product_name,
          quantity, unit_price, cost_price, selling_price, total_amount, total_cost, total_profit,
          currency, transaction_date, status, payment_method, payment_completed_date, notes, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now'))`,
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
        ]
      );

      const newTransaction = await dbGet(
        'SELECT * FROM transactions WHERE id = ?',
        [(result as any).lastID]
      );

      res.status(201).json({ transaction: newTransaction });
    } catch (error: any) {
      if (error.message.includes('UNIQUE constraint')) {
        return res.status(409).json({ error: 'Transaction ID already exists' });
      }
      res.status(500).json({ error: 'Failed to create transaction' });
    }
  } else {
    res.status(405).json({ error: 'Method not allowed' });
  }
}

