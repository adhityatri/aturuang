import type { WishlistContributionRepository } from "../../domain/ports/wishlist-contribution.repository.ts";

export interface UpdateContributionInput {
  contributionId: string;
  amount: number;
}

export class UpdateContribution {
  private readonly repository: WishlistContributionRepository;

  constructor(repository: WishlistContributionRepository) {
    this.repository = repository;
  }

  async execute(input: UpdateContributionInput): Promise<void> {
    await this.repository.update({
      contributionId: input.contributionId,
      amount: input.amount,
    });
  }
}
