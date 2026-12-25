import type {
  WalletMember,
  WalletMemberRole,
} from "../../app/domain/entities/wallet.ts";
import type { WalletMemberRepository } from "../../app/domain/ports/wallet-member.repository.ts";

export class InMemoryWalletMemberRepository implements WalletMemberRepository {
  members: WalletMember[] = [];
  usersByEmail: Record<string, { id: string } | null> = {};
  lastSearchedEmail: string | null = null;

  async listMembers(walletId: string): Promise<WalletMember[]> {
    return this.members.filter((member) => member.wallet_id === walletId);
  }

  async findUserByEmail(email: string): Promise<unknown> {
    this.lastSearchedEmail = email;
    return this.usersByEmail[email] ?? null;
  }

  async addMember(input: {
    walletId: string;
    userId: string;
    role: WalletMemberRole;
  }): Promise<WalletMember> {
    const member: WalletMember = {
      id: `member-${this.members.length + 1}`,
      wallet_id: input.walletId,
      user_id: input.userId,
      email: "",
      role: input.role,
      created_at: new Date().toISOString(),
    };
    this.members = [...this.members, member];
    return member;
  }

  async updateRole(input: {
    memberId: string;
    role: WalletMemberRole;
  }): Promise<WalletMember> {
    const index = this.members.findIndex((member) => member.id === input.memberId);
    if (index === -1) throw new Error("Member not found");

    const updated: WalletMember = { ...this.members[index], role: input.role };
    this.members = this.members.map((member, i) => (i === index ? updated : member));
    return updated;
  }

  async remove(memberId: string): Promise<void> {
    this.members = this.members.filter((member) => member.id !== memberId);
  }
}
