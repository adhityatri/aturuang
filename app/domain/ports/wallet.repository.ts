import type { CreateWalletInput, Wallet } from "../entities/wallet.ts";

export interface WalletRepository {
  listForUser(input: { userId: string }): Promise<Wallet[]>;
  findById(id: string): Promise<Wallet>;
  create(input: CreateWalletInput): Promise<Wallet[] | null>;
  update(input: { id: string; name: string; amount: number }): Promise<Wallet[] | null>;
}
