import { AppError } from "../../domain/errors.ts";
import type { Feedback } from "../../domain/entities/feedback.ts";
import type { FeedbackRepository } from "../../domain/ports/feedback.repository.ts";

export interface SendFeedbackInput {
  userId: string;
  description: string;
  type: string;
}

export class SendFeedback {
  private readonly repository: FeedbackRepository;

  constructor(repository: FeedbackRepository) {
    this.repository = repository;
  }

  async execute(input: SendFeedbackInput): Promise<Feedback> {
    const description = input.description.trim();
    if (description.length < 4) {
      throw new AppError("Masukan minimal 4 karakter", "VALIDATION_ERROR");
    }

    return this.repository.create({
      userId: input.userId,
      description,
      type: input.type,
    });
  }
}
