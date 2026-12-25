import type { HomePictureRepository } from "../../app/domain/ports/home-picture.repository.ts";

export class InMemoryHomePictureRepository implements HomePictureRepository {
  pictures: Record<string, string | null> = {};
  lastUpdated: { userId: string; url: string } | null = null;

  async findByUserId(userId: string): Promise<string | null> {
    return this.pictures[userId] ?? null;
  }

  async updateHomePicture(input: {
    userId: string;
    url: string;
  }): Promise<void> {
    this.pictures[input.userId] = input.url;
    this.lastUpdated = input;
  }
}
