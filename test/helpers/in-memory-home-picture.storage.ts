import type { HomePictureStorage } from "../../app/domain/ports/home-picture.storage.ts";

export class InMemoryHomePictureStorage implements HomePictureStorage {
  uploads: Array<{ path: string; file: File; contentType: string }> = [];
  baseUrl = "https://cdn.test/home-pictures";

  async upload(input: {
    path: string;
    file: File;
    contentType: string;
  }): Promise<void> {
    this.uploads.push(input);
  }

  getPublicUrl(path: string): string {
    return `${this.baseUrl}/${path}`;
  }
}
