import type { AssetRepository } from "../../domain/ports/asset.repository.ts";

export interface RemoveAssetInput {
  userId: string;
  id: string;
}

export class RemoveAsset {
  private readonly repository: AssetRepository;

  constructor(repository: AssetRepository) {
    this.repository = repository;
  }

  async execute(input: RemoveAssetInput): Promise<void> {
    await this.repository.remove({ userId: input.userId, id: input.id });
  }
}
