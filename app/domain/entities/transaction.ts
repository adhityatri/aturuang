export interface TransactionCategory {
  name: string;
  type: string;
  icon?: string;
}

export interface Transaction {
  id: number;
  created_at: string;
  amount: number;
  total_amount?: number;
  notes: string;
  categories: TransactionCategory;
  category_id?: number;
  category_name?: string;
  category_type?: string;
  wallet_id?: string;
  wallet_name?: string;
  creator_name?: string;
}

export interface MonthlyTransactionSum {
  month: string;
  total_amount: number;
  amountFormatted?: string;
}

export type CategorySummary = Record<string, unknown>;

export interface GroupedTransaction {
  title: string;
  value: Transaction[];
}

export interface TransactionPeriod {
  start: Date;
  end: Date;
}

export interface AiReceiptItem {
  description: string;
  amount: number;
  category: string;
}

export interface AiTransaction {
  id: string;
  amount: number;
  category: string;
  description: string;
  date: string;
  type: string;
  items?: AiReceiptItem[];
}

export interface AiReceiptResponse {
  items: AiReceiptItem[];
  date: string;
  merchantName: string;
  global_category: string;
  type: string;
}
