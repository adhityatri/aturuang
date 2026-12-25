import type { Feedback } from "../../domain/entities/feedback.ts";
import type { FeedbackRepository } from "../../domain/ports/feedback.repository.ts";

export interface ListFeedbackInput {
  userId: string;
}

export class ListFeedback {
  private readonly repository: FeedbackRepository;

  constructor(repository: FeedbackRepository) {
    this.repository = repository;
  }

  async execute(input: ListFeedbackInput): Promise<Feedback[]> {
    return this.repository.listByUser(input.userId);
  }
}
