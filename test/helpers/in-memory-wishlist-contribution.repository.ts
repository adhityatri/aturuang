import type { WishlistContribution } from "../../app/domain/entities/wishlist.ts";
import type { WishlistContributionRepository } from "../../app/domain/ports/wishlist-contribution.repository.ts";

export class InMemoryWishlistContributionRepository
  implements WishlistContributionRepository
{
  contributions: WishlistContribution[] = [];
  lastAdd: {
    wishlistId: string;
    userId: string;
    amount: number;
    note?: string;
  } | null = null;

  async list(wishlistId: string): Promise<WishlistContribution[]> {
    return this.contributions.filter(
      (contribution) => contribution.wishlist_id === wishlistId,
    );
  }

  async add(input: {
    wishlistId: string;
    userId: string;
    amount: number;
    note?: string;
  }): Promise<void> {
    this.lastAdd = input;
    const contribution: WishlistContribution = {
      id: `contribution-${this.contributions.length + 1}`,
      wishlist_id: input.wishlistId,
      user_id: input.userId,
      amount: input.amount,
      note: input.note,
      created_at: new Date().toISOString(),
    };
    this.contributions = [...this.contributions, contribution];
  }

  async update(input: {
    contributionId: string;
    amount: number;
  }): Promise<void> {
    const index = this.contributions.findIndex(
      (contribution) => contribution.id === input.contributionId,
    );
    if (index === -1) throw new Error("Contribution not found");

    const updated: WishlistContribution = {
      ...this.contributions[index],
      amount: input.amount,
    };
    this.contributions = this.contributions.map((contribution, i) =>
      i === index ? updated : contribution,
    );
  }

  async remove(contributionId: string): Promise<void> {
    this.contributions = this.contributions.filter(
      (contribution) => contribution.id !== contributionId,
    );
  }
}
