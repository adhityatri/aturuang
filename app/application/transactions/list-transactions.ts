import type { Transaction } from "../../domain/entities/transaction.ts";
import type { TransactionRepository } from "../../domain/ports/transaction.repository.ts";

export interface ListTransactionsCaseInput {
  userId: string;
  categoryTypeFilter: string;
  pageLimit?: number;
}

export class ListTransactions {
  private readonly repository: TransactionRepository;

  constructor(repository: TransactionRepository) {
    this.repository = repository;
  }

  async execute(input: ListTransactionsCaseInput): Promise<Transaction[]> {
    const transactions = await this.repository.listForUser({
      userId: input.userId,
      categoryTypeFilter: input.categoryTypeFilter,
      pageLimit: input.pageLimit,
    });

    return transactions.sort(
      (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
    );
  }
}
