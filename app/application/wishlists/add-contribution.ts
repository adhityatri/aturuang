import type { WishlistContributionRepository } from "../../domain/ports/wishlist-contribution.repository.ts";

export interface AddContributionInput {
  wishlistId: string;
  userId: string;
  amount: number;
  note?: string;
}

export class AddContribution {
  private readonly repository: WishlistContributionRepository;

  constructor(repository: WishlistContributionRepository) {
    this.repository = repository;
  }

  async execute(input: AddContributionInput): Promise<void> {
    await this.repository.add({
      wishlistId: input.wishlistId,
      userId: input.userId,
      amount: input.amount,
      note: input.note,
    });
  }
}
