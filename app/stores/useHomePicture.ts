import {
  HOME_PICTURE_BUCKET,
  homePicturePath,
  isValidHomePicture,
  withCacheBust,
} from "~/utils/homePicture";

export const useHomePicture = defineStore("home-picture-store", () => {
  const supabase = useSupabaseClient();
  const user = useSupabaseUser();

  const url = ref<string | null>(null);
  const loading = ref(false);

  const getHomePicture = async () => {
    if (!user.value?.id) return;

    loading.value = true;
    try {
      const { data, error } = await supabase
        .from("users")
        .select("home_picture")
        .eq("id", user.value.id)
        .maybeSingle();

      if (error) throw error;
      url.value = data?.home_picture ?? null;
    } catch (err) {
      console.error("Error fetching home picture:", err);
    } finally {
      loading.value = false;
    }
  };

  const uploadHomePicture = async (file: File) => {
    if (!user.value?.id) throw new Error("Belum login");
    if (!isValidHomePicture(file)) throw new Error("File harus PNG/JPG/JXL, maksimal 5 MB");

    loading.value = true;
    try {
      const path = homePicturePath(user.value.id, file.type);

      const { error: uploadError } = await supabase.storage
        .from(HOME_PICTURE_BUCKET)
        .upload(path, file, { contentType: file.type, upsert: true });

      if (uploadError) throw uploadError;

      const { data: publicData } = supabase.storage
        .from(HOME_PICTURE_BUCKET)
        .getPublicUrl(path);

      const nextUrl = withCacheBust(publicData.publicUrl, Date.now());
      const { error: updateError } = await supabase
        .from("users")
        .update({ home_picture: nextUrl })
        .eq("id", user.value.id);

      if (updateError) throw updateError;

      url.value = nextUrl;
      return nextUrl;
    } finally {
      loading.value = false;
    }
  };

  return { url, loading, getHomePicture, uploadHomePicture };
});