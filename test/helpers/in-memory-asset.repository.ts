import type { Asset, CreateAssetInput, UpdateAssetInput } from "../../app/domain/entities/asset.ts";
import type { AssetRepository } from "../../app/domain/ports/asset.repository.ts";

export class InMemoryAssetRepository implements AssetRepository {
  private assets: Asset[] = [];

  async listByUser(userId: string): Promise<Asset[]> {
    return this.assets.filter((asset) => asset.user_id === userId);
  }

  async create(input: { userId: string; asset: CreateAssetInput }): Promise<Asset> {
    const asset: Asset = {
      id: `asset-${this.assets.length + 1}`,
      user_id: input.userId,
      name: input.asset.name,
      type: input.asset.type,
      payment_type: input.asset.payment_type,
      stnk_renewal_date: input.asset.stnk_renewal_date ?? null,
      credit_installment_date: input.asset.credit_installment_date ?? null,
      created_at: new Date().toISOString(),
    };
    this.assets = [asset, ...this.assets];
    return asset;
  }

  async update(input: {
    userId: string;
    id: string;
    changes: UpdateAssetInput;
  }): Promise<Asset> {
    const index = this.assets.findIndex(
      (asset) => asset.user_id === input.userId && asset.id === input.id,
    );
    if (index === -1) throw new Error("Asset not found");

    const current = this.assets[index];
    const updated: Asset = {
      ...current,
      ...(input.changes.name !== undefined ? { name: input.changes.name } : {}),
      ...(input.changes.type !== undefined ? { type: input.changes.type } : {}),
      ...(input.changes.payment_type !== undefined
        ? { payment_type: input.changes.payment_type }
        : {}),
      stnk_renewal_date: input.changes.stnk_renewal_date ?? null,
      credit_installment_date: input.changes.credit_installment_date ?? null,
    };
    this.assets = this.assets.map((asset, i) => (i === index ? updated : asset));
    return updated;
  }

  async remove(input: { userId: string; id: string }): Promise<void> {
    this.assets = this.assets.filter(
      (asset) => !(asset.user_id === input.userId && asset.id === input.id),
    );
  }
}
