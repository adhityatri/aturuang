import type { Asset } from "../../domain/entities/asset.ts";
import type { AssetRepository } from "../../domain/ports/asset.repository.ts";

export interface ListAssetsInput {
  userId: string;
}

export class ListAssets {
  private readonly repository: AssetRepository;

  constructor(repository: AssetRepository) {
    this.repository = repository;
  }

  async execute(input: ListAssetsInput): Promise<Asset[]> {
    return this.repository.listByUser(input.userId);
  }
}
