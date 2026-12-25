export type AssetType = "rumah" | "kendaraan" | "tanah" | "perhiasan";
export type PaymentType = "cash" | "kredit";

export interface Asset {
  id: string;
  user_id: string;
  name: string;
  type: AssetType;
  payment_type: PaymentType;
  stnk_renewal_date?: string | null;
  credit_installment_date?: number | null;
  created_at: string;
}

export interface CreateAssetInput {
  name: string;
  type: AssetType;
  payment_type: PaymentType;
  stnk_renewal_date?: string | null;
  credit_installment_date?: number | null;
}

export type UpdateAssetInput = Partial<CreateAssetInput>;
