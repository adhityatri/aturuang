import type { HomePictureStorage } from "~/domain/ports/home-picture.storage";
import { HOME_PICTURE_BUCKET } from "~/domain/rules/home-picture";

type SupabaseClientLike = ReturnType<typeof useSupabaseClient>;

export class SupabaseHomePictureStorage implements HomePictureStorage {
  private readonly client: SupabaseClientLike;

  constructor(client: SupabaseClientLike) {
    this.client = client;
  }

  async upload(input: {
    path: string;
    file: File;
    contentType: string;
  }): Promise<void> {
    const { error } = await this.client.storage
      .from(HOME_PICTURE_BUCKET)
      .upload(input.path, input.file, {
        contentType: input.contentType,
        upsert: true,
      });

    if (error) throw error;
  }

  getPublicUrl(path: string): string {
    const { data } = this.client.storage
      .from(HOME_PICTURE_BUCKET)
      .getPublicUrl(path);

    return data.publicUrl;
  }
}
