import type { WalletMember } from "../../domain/entities/wallet.ts";
import type { WalletMemberRepository } from "../../domain/ports/wallet-member.repository.ts";

export interface ListWalletMembersInput {
  walletId: string;
}

export class ListWalletMembers {
  private readonly repository: WalletMemberRepository;

  constructor(repository: WalletMemberRepository) {
    this.repository = repository;
  }

  async execute(input: ListWalletMembersInput): Promise<WalletMember[]> {
    return this.repository.listMembers(input.walletId);
  }
}
