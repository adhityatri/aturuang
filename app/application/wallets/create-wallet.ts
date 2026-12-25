import type {
  CreateWalletInput,
  Wallet,
} from "../../domain/entities/wallet.ts";
import type { WalletRepository } from "../../domain/ports/wallet.repository.ts";

export type { CreateWalletInput };

export class CreateWallet {
  private readonly repository: WalletRepository;

  constructor(repository: WalletRepository) {
    this.repository = repository;
  }

  async execute(input: CreateWalletInput): Promise<Wallet[] | null> {
    return this.repository.create(input);
  }
}
