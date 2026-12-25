import type { UserProfile } from "~/domain/entities/profile";

export const useProfile = defineStore("profile-store", () => {
  const {
    user,
    getProfile: getProfileUseCase,
    updateProfile: updateProfileUseCase,
  } = useProfileUseCases();

  const detail = ref<UserProfile[]>();

  const getProfile = async () => {
    try {
      const data = await getProfileUseCase.execute({ userId: user.value?.id || "" });
      detail.value = data || [];
      return detail.value || [];
    } catch (err) {
      return err;
    }
  };

  const updateProfile = async (full_name: string, profile_picture?: string | null) => {
    try {
      return await updateProfileUseCase.execute({
        fullName: full_name,
        avatar: profile_picture,
      });
    } catch (err) {
      console.error("Error in updateProfile:", err);
      throw err;
    }
  };

  return {
    detail,
    getProfile,
    updateProfile,
  };
});
