import type { Transaction } from "../../domain/entities/transaction.ts";
import type { TransactionRepository } from "../../domain/ports/transaction.repository.ts";

export interface GetTransactionDetailInput {
  id: string;
}

export class GetTransactionDetail {
  private readonly repository: TransactionRepository;

  constructor(repository: TransactionRepository) {
    this.repository = repository;
  }

  async execute(input: GetTransactionDetailInput): Promise<Transaction[]> {
    return this.repository.findById(input.id);
  }
}
