import type { WishlistContribution } from "~/domain/entities/wishlist";
import type { WishlistContributionRepository } from "~/domain/ports/wishlist-contribution.repository";

type SupabaseClientLike = ReturnType<typeof useSupabaseClient>;

export class SupabaseWishlistContributionRepository
  implements WishlistContributionRepository
{
  private readonly client: SupabaseClientLike;

  constructor(client: SupabaseClientLike) {
    this.client = client;
  }

  async list(wishlistId: string): Promise<WishlistContribution[]> {
    const { data, error } = await this.client.rpc(
      "get_wishlist_contributions_with_user",
      {
        p_wishlist_id: wishlistId,
      },
    );

    if (error) throw error;
    return (data as WishlistContribution[]) || [];
  }

  async add(input: {
    wishlistId: string;
    userId: string;
    amount: number;
    note?: string;
  }): Promise<void> {
    const { error } = await this.client.from("wishlist_contributions").insert({
      wishlist_id: input.wishlistId,
      user_id: input.userId,
      amount: input.amount,
      note: input.note || null,
    });

    if (error) throw error;
  }

  async update(input: {
    contributionId: string;
    amount: number;
  }): Promise<void> {
    const { error } = await this.client
      .from("wishlist_contributions")
      .update({ amount: input.amount })
      .eq("id", input.contributionId);

    if (error) throw error;
  }

  async remove(contributionId: string): Promise<void> {
    const { error } = await this.client
      .from("wishlist_contributions")
      .delete()
      .eq("id", contributionId);

    if (error) throw error;
  }
}
