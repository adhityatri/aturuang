import type { Feedback } from "~/domain/entities/feedback";
import type { CreateFeedbackInput, FeedbackRepository } from "~/domain/ports/feedback.repository";

type SupabaseClientLike = ReturnType<typeof useSupabaseClient>;

export class SupabaseFeedbackRepository implements FeedbackRepository {
  private readonly client: SupabaseClientLike;

  constructor(client: SupabaseClientLike) {
    this.client = client;
  }

  async listByUser(userId: string): Promise<Feedback[]> {
    const { data, error } = await this.client
      .from("feedback")
      .select("*")
      .eq("user_id", userId);

    if (error) throw error;
    return (data ?? []) as Feedback[];
  }

  async create(input: CreateFeedbackInput): Promise<Feedback> {
    const { data, error } = await this.client
      .from("feedback")
      .insert([
        {
          user_id: input.userId,
          description: input.description,
          type: input.type,
          status: "requested",
        },
      ])
      .select()
      .single();

    if (error) throw error;
    return data as Feedback;
  }
}
