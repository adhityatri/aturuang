import type { Feedback } from "~/domain/entities/feedback";

const toError = (err: unknown) =>
  err instanceof Error ? err : new Error("Terjadi kesalahan, coba lagi.");

export const useFeedbackStore = defineStore("feedback-store", () => {
  const { user, listFeedback, sendFeedback } = useFeedbackUseCases();

  const list = ref<Feedback[]>([]);

  const addFeedback = async (payload: { feedback: string; type: string }) => {
    const userId = user.value?.id;
    if (!userId) {
      return { data: null, error: new Error("User belum login") };
    }

    try {
      const data = await sendFeedback.execute({
        userId,
        description: payload.feedback,
        type: payload.type,
      });
      return { data, error: null };
    } catch (err) {
      return { data: null, error: toError(err) };
    }
  };

  const getFeedback = async () => {
    const userId = user.value?.id;
    if (!userId) {
      return { data: null, error: new Error("User belum login") };
    }

    try {
      list.value = await listFeedback.execute({ userId });
      return { data: list.value, error: null };
    } catch (err) {
      return { data: null, error: toError(err) };
    }
  };

  return {
    addFeedback,
    getFeedback,
    list,
  };
});
