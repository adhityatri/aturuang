import type { HomePictureRepository } from "~/domain/ports/home-picture.repository";

type SupabaseClientLike = ReturnType<typeof useSupabaseClient>;

export class SupabaseHomePictureRepository implements HomePictureRepository {
  private readonly client: SupabaseClientLike;

  constructor(client: SupabaseClientLike) {
    this.client = client;
  }

  async findByUserId(userId: string): Promise<string | null> {
    const { data, error } = await this.client
      .from("users")
      .select("home_picture")
      .eq("id", userId)
      .maybeSingle();

    if (error) throw error;
    return (
      (data as { home_picture?: string | null } | null)?.home_picture ?? null
    );
  }

  async updateHomePicture(input: {
    userId: string;
    url: string;
  }): Promise<void> {
    const { error } = await this.client
      .from("users")
      .update({ home_picture: input.url })
      .eq("id", input.userId);

    if (error) throw error;
  }
}
