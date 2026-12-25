import type { Wallet } from "../../domain/entities/wallet.ts";
import type { WalletRepository } from "../../domain/ports/wallet.repository.ts";

export interface UpdateWalletInput {
  id: string;
  name: string;
  amount: number;
}

export class UpdateWallet {
  private readonly repository: WalletRepository;

  constructor(repository: WalletRepository) {
    this.repository = repository;
  }

  async execute(input: UpdateWalletInput): Promise<Wallet[] | null> {
    return this.repository.update(input);
  }
}
