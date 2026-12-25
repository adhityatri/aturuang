import type { CategorySummary } from "../../domain/entities/transaction.ts";
import type { TransactionRepository } from "../../domain/ports/transaction.repository.ts";

export class GetCategorySummary {
  private readonly repository: TransactionRepository;

  constructor(repository: TransactionRepository) {
    this.repository = repository;
  }

  async execute(): Promise<CategorySummary[]> {
    return this.repository.getCategorySummary();
  }
}
