import { GetHomePicture } from "~/application/home-picture/get-home-picture";
import { UploadHomePicture } from "~/application/home-picture/upload-home-picture";
import { SupabaseHomePictureRepository } from "~/infrastructure/remote/supabase/supabase-home-picture.repository";
import { SupabaseHomePictureStorage } from "~/infrastructure/remote/supabase/supabase-home-picture.storage";

/**
 * Composition root untuk modul foto rumah.
 * Store hanya menerima use case, tidak tahu Supabase.
 */
export const useHomePictureUseCases = () => {
  const client = useSupabaseClient();
  const user = useSupabaseUser();
  const repository = new SupabaseHomePictureRepository(client);
  const storage = new SupabaseHomePictureStorage(client);

  return {
    user,
    getHomePicture: new GetHomePicture(repository),
    uploadHomePicture: new UploadHomePicture(repository, storage),
  };
};
