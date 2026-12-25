import { AppError } from "../../domain/errors.ts";
import type { WalletMember, WalletMemberRole } from "../../domain/entities/wallet.ts";
import type { WalletMemberRepository } from "../../domain/ports/wallet-member.repository.ts";

export interface AddWalletMemberInput {
  walletId: string;
  email: string;
  role: WalletMemberRole;
}

export class AddWalletMember {
  private readonly repository: WalletMemberRepository;

  constructor(repository: WalletMemberRepository) {
    this.repository = repository;
  }

  async execute(input: AddWalletMemberInput): Promise<WalletMember> {
    const found = await this.repository.findUserByEmail(input.email.trim().toLowerCase());
    const user = Array.isArray(found) ? found[0] : found;
    const userId = (user as { id?: string } | null | undefined)?.id;

    if (!userId) {
      throw new AppError("Email tidak ditemukan", "NOT_FOUND");
    }

    return this.repository.addMember({
      walletId: input.walletId,
      userId,
      role: input.role,
    });
  }
}
