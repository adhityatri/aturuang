import type { UserProfile } from "../../domain/entities/profile.ts";
import type { ProfileRepository } from "../../domain/ports/profile.repository.ts";

export interface GetProfileInput {
  userId: string;
}

export class GetProfile {
  private readonly repository: ProfileRepository;

  constructor(repository: ProfileRepository) {
    this.repository = repository;
  }

  async execute(input: GetProfileInput): Promise<UserProfile[]> {
    return this.repository.findByUserId(input.userId);
  }
}
