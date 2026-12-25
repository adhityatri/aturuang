import type {
  CategorySummary,
  MonthlyTransactionSum,
  Transaction,
  TransactionPeriod,
} from "~/domain/entities/transaction";
import type { AddTransactionInput, TransactionRepository } from "~/domain/ports/transaction.repository";

type SupabaseClientLike = ReturnType<typeof useSupabaseClient>;

interface TransactionRow {
  categories?: { name?: string; type?: string; icon?: string } | null;
  category_name?: string;
  category_type?: string;
}

export class SupabaseTransactionRepository implements TransactionRepository {
  private readonly client: SupabaseClientLike;

  constructor(client: SupabaseClientLike) {
    this.client = client;
  }

  async listForUser(input: {
    userId: string;
    categoryTypeFilter: string;
    pageLimit?: number;
  }): Promise<Transaction[]> {
    const { data, error } = await this.client.rpc("get_all_transactions_for_user", {
      p_user_id: input.userId,
      p_category_type_filter: input.categoryTypeFilter,
      ...(input.pageLimit && { p_page_limit: input.pageLimit }),
    });

    if (error) throw error;
    return (data || []) as Transaction[];
  }

  async getCategorySummary(): Promise<CategorySummary[]> {
    const { data, error } = await this.client.rpc("get_category_summary");
    if (error) throw error;
    return (data || []) as CategorySummary[];
  }

  async getMonthlySums(): Promise<MonthlyTransactionSum[]> {
    const { data, error } = await this.client.rpc("monthly_transaction_sums_all");
    if (error) throw error;
    return (data || []) as MonthlyTransactionSum[];
  }

  async deleteWithWalletAdjustment(id: string): Promise<void> {
    const { error } = await this.client.rpc("delete_transaction_and_update_wallet", {
      p_transaction_id: id,
    });

    if (error) throw error;
  }

  async moveWalletWithBalanceAdjustment(id: string, newWalletId: string): Promise<boolean> {
    const { data, error } = await this.client.rpc("move_transaction_wallet", {
      p_transaction_id: id,
      p_new_wallet_id: newWalletId,
    });

    if (error) throw error;
    return Boolean(data);
  }

  async listByPeriod(period: TransactionPeriod): Promise<Transaction[]> {
    const { data, error } = await this.client
      .from("transactions")
      .select("*, categories(name, type, icon)")
      .gte("created_at", period.start.toISOString())
      .lte("created_at", period.end.toISOString())
      .order("created_at", { ascending: false });

    if (error) throw error;

    return (data || []).map((transaction) => {
      const row = transaction as TransactionRow;
      return {
        ...row,
        category_name: row.categories?.name ?? row.category_name,
        category_type: row.categories?.type ?? row.category_type,
      } as unknown as Transaction;
    });
  }

  async insert(input: AddTransactionInput): Promise<unknown> {
    const { data, error } = await this.client.rpc("insert_transaction_and_update_wallet", {
      p_user_id: input.userId,
      p_wallet_id: input.walletId,
      p_category_id: input.categoryId,
      p_amount: input.amount,
      p_notes: input.notes || null,
    });

    if (error) throw error;
    return data;
  }

  async findById(id: string): Promise<Transaction[]> {
    const { data, error } = await this.client.rpc("get_transactions_by_id", {
      p_transactions_id: id,
    });

    if (error) throw error;
    return (data || []) as Transaction[];
  }

  async listByWallet(walletId: string): Promise<Transaction[]> {
    const { data, error } = await this.client
      .from("transactions")
      .select("*, categories(type)")
      .eq("wallet_id", walletId)
      .order("created_at", { ascending: false });

    if (error) throw error;
    return (data || []) as Transaction[];
  }
}
