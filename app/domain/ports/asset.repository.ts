import type { Asset, CreateAssetInput, UpdateAssetInput } from "../entities/asset.ts";

export interface AssetRepository {
  listByUser(userId: string): Promise<Asset[]>;
  create(input: { userId: string; asset: CreateAssetInput }): Promise<Asset>;
  update(input: {
    userId: string;
    id: string;
    changes: UpdateAssetInput;
  }): Promise<Asset>;
  remove(input: { userId: string; id: string }): Promise<void>;
}
