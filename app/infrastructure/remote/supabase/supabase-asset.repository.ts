import type { Asset, CreateAssetInput, UpdateAssetInput } from "~/domain/entities/asset";
import type { AssetRepository } from "~/domain/ports/asset.repository";
import { normalizeAssetChanges } from "~/domain/rules/asset";

type SupabaseClientLike = ReturnType<typeof useSupabaseClient>;

export class SupabaseAssetRepository implements AssetRepository {
  private readonly client: SupabaseClientLike;

  constructor(client: SupabaseClientLike) {
    this.client = client;
  }

  async listByUser(userId: string): Promise<Asset[]> {
    const { data, error } = await this.client
      .from("assets")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: false });

    if (error) throw error;
    return (data ?? []) as Asset[];
  }

  async create(input: { userId: string; asset: CreateAssetInput }): Promise<Asset> {
    const { data, error } = await this.client
      .from("assets")
      .insert({
        user_id: input.userId,
        name: input.asset.name.trim(),
        type: input.asset.type,
        payment_type: input.asset.payment_type,
        stnk_renewal_date: input.asset.stnk_renewal_date || null,
        credit_installment_date: input.asset.credit_installment_date || null,
      })
      .select()
      .single();

    if (error) throw error;
    return data as Asset;
  }

  async update(input: {
    userId: string;
    id: string;
    changes: UpdateAssetInput;
  }): Promise<Asset> {
    const { data, error } = await this.client
      .from("assets")
      .update(normalizeAssetChanges(input.changes))
      .eq("id", input.id)
      .eq("user_id", input.userId)
      .select()
      .single();

    if (error) throw error;
    return data as Asset;
  }

  async remove(input: { userId: string; id: string }): Promise<void> {
    const { error } = await this.client
      .from("assets")
      .delete()
      .eq("id", input.id)
      .eq("user_id", input.userId);

    if (error) throw error;
  }
}
