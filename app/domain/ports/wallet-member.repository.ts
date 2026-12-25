import type { WalletMember, WalletMemberRole } from "../entities/wallet.ts";

export interface WalletMemberRepository {
  listMembers(walletId: string): Promise<WalletMember[]>;
  findUserByEmail(email: string): Promise<unknown>;
  addMember(input: {
    walletId: string;
    userId: string;
    role: WalletMemberRole;
  }): Promise<WalletMember>;
  updateRole(input: { memberId: string; role: WalletMemberRole }): Promise<WalletMember>;
  remove(memberId: string): Promise<void>;
}
