export interface Transaction {
  id?: number;
  transaction_id: string;
  buyer_company: string;
  seller_company: string;
  product_name: string;
  quantity: number;
  unit_price: number;
  cost_price?: number;
  selling_price?: number;
  total_amount: number;
  total_cost?: number;
  total_profit?: number;
  currency: string;
  transaction_date: string;
  status: 'pending' | 'completed' | 'cancelled' | 'refunded';
  payment_method?: string;
  payment_completed_date?: string;
  notes?: string;
  created_at?: string;
  updated_at?: string;
}

export interface TransactionStats {
  total_transactions: number;
  total_revenue: number;
  total_profit: number;
  total_cost: number;
  pending_transactions: number;
  completed_transactions: number;
  recent_transactions: Transaction[];
}

