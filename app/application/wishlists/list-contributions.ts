import type { WishlistContribution } from "../../domain/entities/wishlist.ts";
import type { WishlistContributionRepository } from "../../domain/ports/wishlist-contribution.repository.ts";

export interface ListContributionsInput {
  wishlistId: string;
}

export class ListContributions {
  private readonly repository: WishlistContributionRepository;

  constructor(repository: WishlistContributionRepository) {
    this.repository = repository;
  }

  async execute(input: ListContributionsInput): Promise<WishlistContribution[]> {
    return this.repository.list(input.wishlistId);
  }
}
