// Kompatibilitas sementara: nama tipe lama dipertahankan untuk UI yang sudah ada.
// Sumber kanonik ada di domain/entities.
import type { Asset, CreateAssetInput } from "../domain/entities/asset.ts";

export type { AssetType, PaymentType } from "../domain/entities/asset.ts";

export type iAsset = Asset;
export type iAssetCreate = CreateAssetInput;
