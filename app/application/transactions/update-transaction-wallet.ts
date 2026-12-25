import type { TransactionRepository } from "../../domain/ports/transaction.repository.ts";

export interface UpdateTransactionWalletInput {
  id: string;
  newWalletId: string;
}

export interface UpdateTransactionWalletResult {
  changed: boolean;
  message?: string;
}

export class UpdateTransactionWallet {
  private readonly transactionRepository: TransactionRepository;

  constructor(transactionRepository: TransactionRepository) {
    this.transactionRepository = transactionRepository;
  }

  async execute(input: UpdateTransactionWalletInput): Promise<UpdateTransactionWalletResult> {
    const changed = await this.transactionRepository.moveWalletWithBalanceAdjustment(
      input.id,
      input.newWalletId,
    );

    if (!changed) {
      return { changed: false, message: "Wallet sama, tidak ada perubahan" };
    }

    return { changed: true };
  }
}
