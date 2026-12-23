import type { Asset, CreateAssetInput, UpdateAssetInput } from "~/domain/entities/asset";

export const useAssets = defineStore("assets-store", () => {
  const {
    user,
    listAssets,
    addAsset: addAssetUseCase,
    updateAsset: updateAssetUseCase,
    removeAsset: removeAssetUseCase,
  } = useAssetUseCases();

  const assets = ref<Asset[]>([]);
  const loading = ref(false);

  const getAssets = async () => {
    const userId = user.value?.id;
    if (!userId) return;

    loading.value = true;
    try {
      assets.value = await listAssets.execute({ userId });
    } catch (err) {
      console.error("Error fetching assets:", err);
      throw err;
    } finally {
      loading.value = false;
    }
  };

  const insertAsset = async (payload: CreateAssetInput) => {
    const userId = user.value?.id;
    if (!userId) return;

    const data = await addAssetUseCase.execute({ userId, asset: payload });
    assets.value = [data, ...assets.value];
    return data;
  };

  const updateAsset = async (id: string, payload: UpdateAssetInput) => {
    const userId = user.value?.id;
    if (!userId) return;

    const data = await updateAssetUseCase.execute({
      userId,
      id,
      changes: payload,
    });
    assets.value = assets.value.map((item) => (item.id === id ? data : item));
    return data;
  };

  const removeAsset = async (id: string) => {
    const userId = user.value?.id;
    if (!userId) return;

    await removeAssetUseCase.execute({ userId, id });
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
