import { ListFeedback } from "~/application/feedback/list-feedback";
import { SendFeedback } from "~/application/feedback/send-feedback";
import { SupabaseFeedbackRepository } from "~/infrastructure/remote/supabase/supabase-feedback.repository";

/**
 * Composition root untuk modul feedback.
 * Store hanya menerima use case, tidak tahu Supabase.
 */
export const useFeedbackUseCases = () => {
  const client = useSupabaseClient();
  const user = useSupabaseUser();
  const repository = new SupabaseFeedbackRepository(client);

  return {
    user,
    listFeedback: new ListFeedback(repository),
    sendFeedback: new SendFeedback(repository),
  };
};
