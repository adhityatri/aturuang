import { GetProfile } from "~/application/profile/get-profile";
import { UpdateProfile } from "~/application/profile/update-profile";
import { SupabaseAccountRepository } from "~/infrastructure/remote/supabase/supabase-account.repository";
import { SupabaseProfileRepository } from "~/infrastructure/remote/supabase/supabase-profile.repository";

/**
 * Composition root untuk modul profile.
 * Store hanya menerima use case, tidak tahu Supabase.
 */
export const useProfileUseCases = () => {
  const client = useSupabaseClient();
  const user = useSupabaseUser();
  const profileRepository = new SupabaseProfileRepository(client);
  const accountRepository = new SupabaseAccountRepository(client);

  return {
    user,
    getProfile: new GetProfile(profileRepository),
    updateProfile: new UpdateProfile(accountRepository),
  };
};
