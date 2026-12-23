import type { AssetType, PaymentType, iAsset } from "~/types/assets";

export { buildAssetPayload, isValidAssetInput } from "../domain/rules/asset.ts";
export type { AssetFormInput } from "../domain/rules/asset.ts";

export const assetTypeLabel: Record<AssetType, string> = {
  rumah: "Rumah",
  kendaraan: "Kendaraan",
  tanah: "Tanah",
  perhiasan: "Perhiasan",
};

export const assetTypeIcon: Record<AssetType, string> = {
  rumah: "solar:home-2-linear",
  kendaraan: "solar:car-linear",
  tanah: "solar:map-point-linear",
  perhiasan: "solar:diamond-linear",
};

export const paymentTypeLabel: Record<PaymentType, string> = {
  cash: "Cash",
  kredit: "Kredit",
};

export const filterAssets = (
  assets: iAsset[],
  opts: { type: AssetType | "all"; search: string },
): iAsset[] => {
  const search = opts.search.trim().toLowerCase();
  return assets.filter((asset) => {
    const matchType = opts.type === "all" || asset.type === opts.type;
    const matchSearch = !search || asset.name.toLowerCase().includes(search);
    return matchType && matchSearch;
  });
};
