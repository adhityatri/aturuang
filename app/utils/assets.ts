import type { AssetType, PaymentType, iAsset, iAssetCreate } from "~/types/assets";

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

export interface AssetFormInput {
  name: string;
  type: AssetType;
  paymentType: PaymentType;
  stnkDate: string;
  installmentDate: number | null;
}

const isValidInstallmentDay = (value: number | null) =>
  Number(value) >= 1 && Number(value) <= 31;

export const isValidAssetInput = (input: AssetFormInput): boolean =>
  input.name.trim().length >= 2 &&
  (input.paymentType !== "kredit" || isValidInstallmentDay(input.installmentDate));

export const buildAssetPayload = (input: AssetFormInput): iAssetCreate => ({
  name: input.name.trim(),
  type: input.type,
  payment_type: input.paymentType,
  stnk_renewal_date: input.type === "kendaraan" ? input.stnkDate || null : null,
  credit_installment_date:
    input.paymentType === "kredit" ? Number(input.installmentDate) : null,
});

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
