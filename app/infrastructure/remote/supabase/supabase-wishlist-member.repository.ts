import type { WishlistMember } from "~/domain/entities/wishlist";
import type { WishlistMemberRepository } from "~/domain/ports/wishlist-member.repository";

type SupabaseClientLike = ReturnType<typeof useSupabaseClient>;

export class SupabaseWishlistMemberRepository implements WishlistMemberRepository {
  private readonly client: SupabaseClientLike;

  constructor(client: SupabaseClientLike) {
    this.client = client;
  }

  async listMembers(wishlistId: string): Promise<WishlistMember[]> {
    const { data, error } = await this.client.rpc("get_wishlist_members", {
      p_wishlist_id: wishlistId,
    });

    if (error) throw error;
    return (data as WishlistMember[]) || [];
  }

  async findUserByEmail(email: string): Promise<unknown> {
    const { data, error } = await this.client.rpc("find_user_by_email", {
      p_email: email,
    });

    if (error) throw error;
    return data;
  }

  async addMember(input: { wishlistId: string; userId: string }): Promise<void> {
    const { error } = await this.client.from("wishlist_member").insert({
      wishlist_id: input.wishlistId,
      user_id: input.userId,
    });

    if (error) throw error;
  }

  async removeMember(memberId: string): Promise<void> {
    const { error } = await this.client
      .from("wishlist_member")
      .delete()
      .eq("id", memberId);

    if (error) throw error;
  }
}
