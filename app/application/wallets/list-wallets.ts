import type { Wallet } from "../../domain/entities/wallet.ts";
import type { WalletRepository } from "../../domain/ports/wallet.repository.ts";

export interface ListWalletsInput {
  userId: string;
}

export class ListWallets {
  private readonly repository: WalletRepository;

  constructor(repository: WalletRepository) {
    this.repository = repository;
  }

  async execute(input: ListWalletsInput): Promise<Wallet[]> {
    return this.repository.listForUser({ userId: input.userId });
  }
}
