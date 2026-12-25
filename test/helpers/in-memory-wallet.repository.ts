import type { Wallet, CreateWalletInput } from "../../app/domain/entities/wallet.ts";
import type { WalletRepository } from "../../app/domain/ports/wallet.repository.ts";

export class InMemoryWalletRepository implements WalletRepository {
  wallets: Wallet[];

  constructor(wallets: Wallet[] = []) {
    this.wallets = wallets.map((wallet) => ({ ...wallet }));
  }

  async listForUser(): Promise<Wallet[]> {
    return this.wallets;
  }

  async findById(id: string): Promise<Wallet> {
    const wallet = this.wallets.find((item) => item.id === id);
    if (!wallet) throw new Error("Wallet not found");
    return wallet;
  }

  async findAmountById(id: string): Promise<number | null> {
    return this.wallets.find((item) => item.id === id)?.amount ?? null;
  }

  async create(input: CreateWalletInput): Promise<Wallet[] | null> {
    const wallet: Wallet = {
      id: `wallet-${this.wallets.length + 1}`,
      name: input.name,
      amount: input.amount,
      created_at: new Date().toISOString(),
    };
    this.wallets = [wallet, ...this.wallets];
    return [wallet];
  }

  async update(input: {
    id: string;
    name: string;
    amount: number;
  }): Promise<Wallet[] | null> {
    const index = this.wallets.findIndex((wallet) => wallet.id === input.id);
    if (index === -1) return null;

    const updated: Wallet = {
      ...this.wallets[index],
      name: input.name,
      amount: input.amount,
    };
    this.wallets = this.wallets.map((wallet, i) => (i === index ? updated : wallet));
    return [updated];
  }

  async updateAmount(input: { id: string; amount: number }): Promise<void> {
    this.wallets = this.wallets.map((wallet) =>
      wallet.id === input.id ? { ...wallet, amount: input.amount } : wallet,
    );
  }
}
