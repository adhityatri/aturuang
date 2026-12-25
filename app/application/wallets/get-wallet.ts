import type { Wallet } from "../../domain/entities/wallet.ts";
import type { WalletRepository } from "../../domain/ports/wallet.repository.ts";

export interface GetWalletInput {
  id: string;
}

export class GetWallet {
  private readonly repository: WalletRepository;

  constructor(repository: WalletRepository) {
    this.repository = repository;
  }

  async execute(input: GetWalletInput): Promise<Wallet> {
    return this.repository.findById(input.id);
  }
}
