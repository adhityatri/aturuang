import type { WalletMemberRepository } from "../../domain/ports/wallet-member.repository.ts";

export interface RemoveWalletMemberInput {
  memberId: string;
}

export class RemoveWalletMember {
  private readonly repository: WalletMemberRepository;

  constructor(repository: WalletMemberRepository) {
    this.repository = repository;
  }

  async execute(input: RemoveWalletMemberInput): Promise<void> {
    return this.repository.remove(input.memberId);
  }
}
