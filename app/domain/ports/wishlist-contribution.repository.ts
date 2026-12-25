import type { WishlistContribution } from "../entities/wishlist.ts";

export interface WishlistContributionRepository {
  list(wishlistId: string): Promise<WishlistContribution[]>;
  add(input: {
    wishlistId: string;
    userId: string;
    amount: number;
    note?: string;
  }): Promise<void>;
  update(input: { contributionId: string; amount: number }): Promise<void>;
  remove(contributionId: string): Promise<void>;
}
