import type { iAsset, iAssetCreate } from "~/types/assets";

export const useAssets = defineStore("assets-store", () => {
  const supabase = useSupabaseClient();
  const user = useSupabaseUser();

  const assets = ref<iAsset[]>([]);
  const loading = ref(false);

  const getAssets = async () => {
    if (!user.value?.id) return;
    loading.value = true;
    try {
      const { data, error } = await supabase
        .from("assets")
        .select("*")
        .eq("user_id", user.value.id)
        .order("created_at", { ascending: false });

      if (error) throw error;
      assets.value = (data ?? []) as iAsset[];
    } catch (err) {
      console.error("Error fetching assets:", err);
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const insertAsset = async (payload: iAssetCreate) => {
    if (!user.value?.id) return;

    const { data, error } = await supabase
      .from("assets")
      .insert({
        user_id: user.value.id,
        name: payload.name.trim(),
        type: payload.type,
        payment_type: payload.payment_type,
        stnk_renewal_date: payload.stnk_renewal_date || null,
        credit_installment_date: payload.credit_installment_date || null,
      })
      .select()
      .single();

    if (error) throw error;
    assets.value = [data as iAsset, ...assets.value];
    return data as iAsset;
  };

  const updateAsset = async (id: string, payload: Partial<iAssetCreate>) => {
    if (!user.value?.id) return;

    const { data, error } = await supabase
      .from("assets")
      .update({
        ...(payload.name ? { name: payload.name.trim() } : {}),
        ...(payload.type ? { type: payload.type } : {}),
        ...(payload.payment_type ? { payment_type: payload.payment_type } : {}),
        stnk_renewal_date: payload.stnk_renewal_date || null,
        credit_installment_date: payload.credit_installment_date || null,
      })
      .eq("id", id)
      .eq("user_id", user.value.id)
      .select()
      .single();

    if (error) throw error;
    assets.value = assets.value.map((item) => (item.id === id ? (data as iAsset) : item));
    return data as iAsset;
  };

  const removeAsset = async (id: string) => {
    if (!user.value?.id) return;

    const { error } = await supabase
      .from("assets")
      .delete()
      .eq("id", id)
      .eq("user_id", user.value.id);

    if (error) throw error;
    assets.value = assets.value.filter((item) => item.id !== id);
  };

  return {
    assets,
    loading,
    getAssets,
    insertAsset,
    updateAsset,
    removeAsset,
  };
});
