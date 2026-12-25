import type { Transaction, TransactionPeriod } from "../../domain/entities/transaction.ts";
import type { TransactionRepository } from "../../domain/ports/transaction.repository.ts";

export interface GetTransactionsByPeriodInput {
  period: TransactionPeriod;
}

export class GetTransactionsByPeriod {
  private readonly repository: TransactionRepository;

  constructor(repository: TransactionRepository) {
    this.repository = repository;
  }

  async execute(input: GetTransactionsByPeriodInput): Promise<Transaction[]> {
    return this.repository.listByPeriod(input.period);
  }
}
