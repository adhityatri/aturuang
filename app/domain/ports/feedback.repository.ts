import type { Feedback } from "../entities/feedback.ts";

export interface CreateFeedbackInput {
  userId: string;
  description: string;
  type: string;
}

export interface FeedbackRepository {
  listByUser(userId: string): Promise<Feedback[]>;
  create(input: CreateFeedbackInput): Promise<Feedback>;
}
