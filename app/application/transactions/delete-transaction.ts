import type { TransactionRepository } from "../../domain/ports/transaction.repository.ts";

export interface DeleteTransactionInput {
  id: string;
}

export class DeleteTransaction {
  private readonly transactionRepository: TransactionRepository;

  constructor(transactionRepository: TransactionRepository) {
    this.transactionRepository = transactionRepository;
  }

  async execute(input: DeleteTransactionInput): Promise<void> {
    await this.transactionRepository.deleteWithWalletAdjustment(input.id);
  }
}
