import { AppError } from "../../domain/errors.ts";
import type { Asset, UpdateAssetInput } from "../../domain/entities/asset.ts";
import type { AssetRepository } from "../../domain/ports/asset.repository.ts";
import { isValidAssetPayload, normalizeAssetChanges } from "../../domain/rules/asset.ts";

export interface UpdateAssetInputCase {
  userId: string;
  id: string;
  changes: UpdateAssetInput;
}

export class UpdateAsset {
  private readonly repository: AssetRepository;

  constructor(repository: AssetRepository) {
    this.repository = repository;
  }

  async execute(input: UpdateAssetInputCase): Promise<Asset> {
    const normalized = normalizeAssetChanges(input.changes);

    const hasCompleteCoreFields =
      normalized.name !== undefined &&
      normalized.type !== undefined &&
      normalized.payment_type !== undefined;

    if (
      hasCompleteCoreFields &&
      !isValidAssetPayload({
        name: normalized.name!,
        type: normalized.type!,
        payment_type: normalized.payment_type!,
        stnk_renewal_date: normalized.stnk_renewal_date,
        credit_installment_date: normalized.credit_installment_date,
      })
    ) {
      throw new AppError("Data aset tidak valid", "VALIDATION_ERROR");
    }

    return this.repository.update({
      userId: input.userId,
      id: input.id,
      changes: normalized,
    });
  }
}
