import type { WalletMember, WalletMemberRole } from "~/domain/entities/wallet";
import type { WalletMemberRepository } from "~/domain/ports/wallet-member.repository";

type SupabaseClientLike = ReturnType<typeof useSupabaseClient>;

export class SupabaseWalletMemberRepository implements WalletMemberRepository {
  private readonly client: SupabaseClientLike;

  constructor(client: SupabaseClientLike) {
    this.client = client;
  }

  async listMembers(walletId: string): Promise<WalletMember[]> {
    const { data, error } = await this.client.rpc("get_wallet_members", {
      p_wallet_id: walletId,
    });
    if (error) throw error;
    return (data || []) as WalletMember[];
  }

  async findUserByEmail(email: string): Promise<unknown> {
    const { data, error } = await this.client.rpc("find_user_by_email", {
      p_email: email,
    });
    if (error) throw error;
    return data;
  }

  async addMember(input: {
    walletId: string;
    userId: string;
    role: WalletMemberRole;
  }): Promise<WalletMember> {
    const { data, error } = await this.client
      .from("wallet_member")
      .insert({
        wallet_id: input.walletId,
        user_id: input.userId,
        role: input.role,
      })
      .select()
      .single();
    if (error) throw error;
    return data as WalletMember;
  }

  async updateRole(input: {
    memberId: string;
    role: WalletMemberRole;
  }): Promise<WalletMember> {
    const { data, error } = await this.client
      .from("wallet_member")
      .update({ role: input.role })
      .eq("id", input.memberId)
      .select()
      .single();
    if (error) throw error;
    return data as WalletMember;
  }

  async remove(memberId: string): Promise<void> {
    const { error } = await this.client
      .from("wallet_member")
      .delete()
      .eq("id", memberId);
    if (error) throw error;
  }
}
