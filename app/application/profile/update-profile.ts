import type { UpdateProfileInput } from "../../domain/entities/profile.ts";
import type { AccountRepository } from "../../domain/ports/account.repository.ts";

export class UpdateProfile {
  private readonly repository: AccountRepository;

  constructor(repository: AccountRepository) {
    this.repository = repository;
  }

  async execute(input: UpdateProfileInput): Promise<unknown> {
    return this.repository.updateProfileMetadata(input);
  }
}
