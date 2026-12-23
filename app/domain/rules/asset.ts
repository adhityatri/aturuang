import type { AssetType, CreateAssetInput, PaymentType } from "../entities/asset.ts";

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

export const buildAssetPayload = (input: AssetFormInput): CreateAssetInput => ({
  name: input.name.trim(),
  type: input.type,
  payment_type: input.paymentType,
  stnk_renewal_date: input.type === "kendaraan" ? input.stnkDate || null : null,
  credit_installment_date:
    input.paymentType === "kredit" ? Number(input.installmentDate) : null,
});

export const isValidAssetPayload = (input: CreateAssetInput): boolean =>
  input.name.trim().length >= 2 &&
  (input.payment_type !== "kredit" ||
    (input.credit_installment_date !== null &&
      input.credit_installment_date !== undefined &&
      isValidInstallmentDay(input.credit_installment_date)));

export const normalizeAssetChanges = (changes: Partial<CreateAssetInput>) => ({
  ...(changes.name ? { name: changes.name.trim() } : {}),
  ...(changes.type ? { type: changes.type } : {}),
  ...(changes.payment_type ? { payment_type: changes.payment_type } : {}),
  stnk_renewal_date: changes.stnk_renewal_date || null,
  credit_installment_date: changes.credit_installment_date || null,
});
