import type { Feedback } from "../../app/domain/entities/feedback.ts";
import type {
  CreateFeedbackInput,
  FeedbackRepository,
} from "../../app/domain/ports/feedback.repository.ts";

export class InMemoryFeedbackRepository implements FeedbackRepository {
  private items: Feedback[] = [];

  async listByUser(userId: string): Promise<Feedback[]> {
    return this.items.filter((item) => item.user_id === userId);
  }

  async create(input: CreateFeedbackInput): Promise<Feedback> {
    const feedback: Feedback = {
      id: `feedback-${this.items.length + 1}`,
      user_id: input.userId,
      description: input.description,
      type: input.type,
      status: "requested",
      created_at: new Date().toISOString(),
    };
    this.items = [feedback, ...this.items];
    return feedback;
  }
}
