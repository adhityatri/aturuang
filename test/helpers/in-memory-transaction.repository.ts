import type {
  CategorySummary,
  MonthlyTransactionSum,
  Transaction,
  TransactionPeriod,
} from "../../app/domain/entities/transaction.ts";
import type {
  AddTransactionInput,
  ListTransactionsInput,
  TransactionRepository,
} from "../../app/domain/ports/transaction.repository.ts";
import {
  getWalletBalanceDeltaOnDelete,
  getWalletBalanceDeltasOnMove,
} from "../../app/domain/rules/wallet-balance.ts";
import type { InMemoryCategoryRepository } from "./in-memory-category.repository.ts";
import type { InMemoryWalletRepository } from "./in-memory-wallet.repository.ts";

export interface InMemoryTransactionRepositoryDeps {
  walletRepository?: InMemoryWalletRepository;
  categoryRepository?: InMemoryCategoryRepository;
}

export class InMemoryTransactionRepository implements TransactionRepository {
  items: Transaction[];
  lastInsertInput: AddTransactionInput | null = null;
  private readonly walletRepository?: InMemoryWalletRepository;
  private readonly categoryRepository?: InMemoryCategoryRepository;

  constructor(items: Transaction[] = [], deps: InMemoryTransactionRepositoryDeps = {}) {
    this.items = items;
    this.walletRepository = deps.walletRepository;
    this.categoryRepository = deps.categoryRepository;
  }

  async listForUser(input: ListTransactionsInput): Promise<Transaction[]> {
    const filtered =
      input.categoryTypeFilter === "all"
        ? this.items
        : this.items.filter((item) => item.category_type === input.categoryTypeFilter);
    return input.pageLimit ? filtered.slice(0, input.pageLimit) : filtered;
  }

  async getCategorySummary(): Promise<CategorySummary[]> {
    return [];
  }

  async getMonthlySums(): Promise<MonthlyTransactionSum[]> {
    return [];
  }

  async deleteWithWalletAdjustment(id: string): Promise<void> {
    const index = this.items.findIndex((transaction) => String(transaction.id) === String(id));
    if (index === -1) throw new Error("Not found");

    const [item] = this.items.splice(index, 1);
    if (!item.wallet_id || !this.walletRepository) return;

    const categoryType = this.categoryRepository
      ? await this.categoryRepository.findTypeById(item.category_id)
      : null;
    const currentAmount = await this.walletRepository.findAmountById(item.wallet_id);
    if (currentAmount === null) return;

    const delta = getWalletBalanceDeltaOnDelete(categoryType, Number(item.amount) || 0);
    await this.walletRepository.updateAmount({
      id: item.wallet_id,
      amount: currentAmount + delta,
    });
  }

  async moveWalletWithBalanceAdjustment(id: string, newWalletId: string): Promise<boolean> {
    const item = this.items.find((transaction) => String(transaction.id) === String(id));
    if (!item) throw new Error("Transaksi tidak ditemukan");
    if (item.wallet_id === newWalletId) return false;

    const categoryType = this.categoryRepository
      ? await this.categoryRepository.findTypeById(item.category_id)
      : null;
    const { fromWalletDelta, toWalletDelta } = getWalletBalanceDeltasOnMove(
      categoryType,
      Number(item.amount) || 0,
    );

    if (this.walletRepository) {
      if (item.wallet_id) {
        const oldAmount = await this.walletRepository.findAmountById(item.wallet_id);
        if (oldAmount !== null) {
          await this.walletRepository.updateAmount({
            id: item.wallet_id,
            amount: oldAmount + fromWalletDelta,
          });
        }
      }

      const newAmount = await this.walletRepository.findAmountById(newWalletId);
      if (newAmount !== null) {
        await this.walletRepository.updateAmount({
          id: newWalletId,
          amount: newAmount + toWalletDelta,
        });
      }
    }

    this.items = this.items.map((transaction) =>
      String(transaction.id) === String(id)
        ? { ...transaction, wallet_id: newWalletId }
        : transaction,
    );
    return true;
  }

  async listByPeriod(period: TransactionPeriod): Promise<Transaction[]> {
    return this.items.filter((transaction) => {
      const date = new Date(transaction.created_at);
      return date >= period.start && date <= period.end;
    });
  }

  async insert(input: AddTransactionInput): Promise<unknown> {
    this.lastInsertInput = input;
    return "transaction-new";
  }

  async findById(id: string): Promise<Transaction[]> {
    return this.items.filter((transaction) => String(transaction.id) === String(id));
  }

  async listByWallet(walletId: string): Promise<Transaction[]> {
    return this.items.filter((transaction) => transaction.wallet_id === walletId);
  }
}
