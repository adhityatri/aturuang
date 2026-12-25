export const useHomePicture = defineStore("home-picture-store", () => {
  const {
    user,
    getHomePicture: getHomePictureUseCase,
    uploadHomePicture: uploadHomePictureUseCase,
  } = useHomePictureUseCases();

  const url = ref<string | null>(null);
  const loading = ref(false);

  const getHomePicture = async () => {
    const userId = user.value?.id;
    if (!userId) return;

    loading.value = true;
    try {
      url.value = await getHomePictureUseCase.execute({ userId });
    } catch (err) {
      console.error("Error fetching home picture:", err);
    } finally {
      loading.value = false;
    }
  };

  const uploadHomePicture = async (file: File) => {
    const userId = user.value?.id;
    if (!userId) throw new Error("Belum login");

    loading.value = true;
    try {
      const nextUrl = await uploadHomePictureUseCase.execute({ userId, file });
      url.value = nextUrl;
      return nextUrl;
    } finally {
      loading.value = false;
    }
  };

  return { url, loading, getHomePicture, uploadHomePicture };
});
