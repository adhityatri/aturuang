import type { WalletMember, WalletMemberRole } from "../../domain/entities/wallet.ts";
import type { WalletMemberRepository } from "../../domain/ports/wallet-member.repository.ts";

export interface UpdateWalletMemberRoleInput {
  memberId: string;
  role: WalletMemberRole;
}

export class UpdateWalletMemberRole {
  private readonly repository: WalletMemberRepository;

  constructor(repository: WalletMemberRepository) {
    this.repository = repository;
  }

  async execute(input: UpdateWalletMemberRoleInput): Promise<WalletMember> {
    return this.repository.updateRole({
      memberId: input.memberId,
      role: input.role,
    });
  }
}
