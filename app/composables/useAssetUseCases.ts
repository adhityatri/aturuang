import { AddAsset } from "~/application/assets/add-asset";
import { ListAssets } from "~/application/assets/list-assets";
import { RemoveAsset } from "~/application/assets/remove-asset";
import { UpdateAsset } from "~/application/assets/update-asset";
import { SupabaseAssetRepository } from "~/infrastructure/remote/supabase/supabase-asset.repository";

/**
 * Composition root untuk modul assets.
 * Store hanya menerima use case, tidak tahu Supabase.
 */
export const useAssetUseCases = () => {
  const client = useSupabaseClient();
  const user = useSupabaseUser();
  const repository = new SupabaseAssetRepository(client);

  return {
    user,
    listAssets: new ListAssets(repository),
    addAsset: new AddAsset(repository),
    updateAsset: new UpdateAsset(repository),
    removeAsset: new RemoveAsset(repository),
  };
};
