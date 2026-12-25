import type { UpdateProfileInput } from "../../app/domain/entities/profile.ts";
import type { AccountRepository } from "../../app/domain/ports/account.repository.ts";

export class InMemoryAccountRepository implements AccountRepository {
  public lastUpdate: UpdateProfileInput | null = null;

  async updateProfileMetadata(input: UpdateProfileInput): Promise<unknown> {
    this.lastUpdate = input;
    return {
      user: {
        user_metadata: {
          full_name: input.fullName,
          avatar: input.avatar,
        },
      },
    };
  }
}
