import type { UserProfile } from "~/domain/entities/profile";
import type { ProfileRepository } from "~/domain/ports/profile.repository";

type SupabaseClientLike = ReturnType<typeof useSupabaseClient>;

export class SupabaseProfileRepository implements ProfileRepository {
  private readonly client: SupabaseClientLike;

  constructor(client: SupabaseClientLike) {
    this.client = client;
  }

  async findByUserId(userId: string): Promise<UserProfile[]> {
    const { data, error } = await this.client
      .from("users")
      .select("*")
      .eq("id", userId);

    if (error) throw error;
    return (data ?? []) as UserProfile[];
  }
}
