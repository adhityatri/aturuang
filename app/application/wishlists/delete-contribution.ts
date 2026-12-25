import type { WishlistContributionRepository } from "../../domain/ports/wishlist-contribution.repository.ts";

export interface DeleteContributionInput {
  contributionId: string;
}

export class DeleteContribution {
  private readonly repository: WishlistContributionRepository;

  constructor(repository: WishlistContributionRepository) {
    this.repository = repository;
  }

  async execute(input: DeleteContributionInput): Promise<void> {
    await this.repository.remove(input.contributionId);
  }
}
