import type { UpdateProfileInput } from "~/domain/entities/profile";
import type { AccountRepository } from "~/domain/ports/account.repository";

type SupabaseClientLike = ReturnType<typeof useSupabaseClient>;

export class SupabaseAccountRepository implements AccountRepository {
  private readonly client: SupabaseClientLike;

  constructor(client: SupabaseClientLike) {
    this.client = client;
  }

  async updateProfileMetadata(input: UpdateProfileInput): Promise<unknown> {
    const { data, error } = await this.client.auth.updateUser({
      data: {
        full_name: input.fullName,
        avatar: input.avatar,
      },
    });

    if (error) throw error;
    return data;
  }
}
