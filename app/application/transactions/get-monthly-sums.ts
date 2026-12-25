import type { MonthlyTransactionSum } from "../../domain/entities/transaction.ts";
import type { TransactionRepository } from "../../domain/ports/transaction.repository.ts";

export class GetMonthlyTransactionSums {
  private readonly repository: TransactionRepository;

  constructor(repository: TransactionRepository) {
    this.repository = repository;
  }

  async execute(): Promise<MonthlyTransactionSum[]> {
    return this.repository.getMonthlySums();
  }
}
