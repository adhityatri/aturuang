import { AppError } from "../../domain/errors.ts";
import type { Asset, CreateAssetInput } from "../../domain/entities/asset.ts";
import type { AssetRepository } from "../../domain/ports/asset.repository.ts";
import { isValidAssetPayload } from "../../domain/rules/asset.ts";

export interface AddAssetInput {
  userId: string;
  asset: CreateAssetInput;
}

export class AddAsset {
  private readonly repository: AssetRepository;

  constructor(repository: AssetRepository) {
    this.repository = repository;
  }

  async execute(input: AddAssetInput): Promise<Asset> {
    if (!isValidAssetPayload(input.asset)) {
      throw new AppError("Data aset tidak valid", "VALIDATION_ERROR");
    }

    return this.repository.create({
      userId: input.userId,
      asset: {
        ...input.asset,
        name: input.asset.name.trim(),
      },
    });
  }
}
