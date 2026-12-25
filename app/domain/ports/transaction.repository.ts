import type {
  CategorySummary,
  MonthlyTransactionSum,
  Transaction,
  TransactionPeriod,
} from "../entities/transaction.ts";

export interface ListTransactionsInput {
  userId: string;
  categoryTypeFilter: string;
  pageLimit?: number;
}

export interface AddTransactionInput {
  userId: string;
  walletId: string;
  categoryId: number;
  amount: number;
  notes?: string;
}

export interface TransactionRepository {
  listForUser(input: ListTransactionsInput): Promise<Transaction[]>;
  getCategorySummary(): Promise<CategorySummary[]>;
  getMonthlySums(): Promise<MonthlyTransactionSum[]>;
  deleteWithWalletAdjustment(id: string): Promise<void>;
  moveWalletWithBalanceAdjustment(id: string, newWalletId: string): Promise<boolean>;
  listByPeriod(period: TransactionPeriod): Promise<Transaction[]>;
  insert(input: AddTransactionInput): Promise<unknown>;
  findById(id: string): Promise<Transaction[]>;
  listByWallet(walletId: string): Promise<Transaction[]>;
}
