import type { Transaction } from "../../domain/entities/transaction.ts";
import type { TransactionRepository } from "../../domain/ports/transaction.repository.ts";

export interface GetTransactionsByWalletInput {
  walletId: string;
}

export class GetTransactionsByWallet {
  private readonly repository: TransactionRepository;

  constructor(repository: TransactionRepository) {
    this.repository = repository;
  }

  async execute(input: GetTransactionsByWalletInput): Promise<Transaction[]> {
    return this.repository.listByWallet(input.walletId);
  }
}
