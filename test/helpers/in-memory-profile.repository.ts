import type { UserProfile } from "../../app/domain/entities/profile.ts";
import type { ProfileRepository } from "../../app/domain/ports/profile.repository.ts";

export class InMemoryProfileRepository implements ProfileRepository {
  private items: UserProfile[];

  constructor(items: UserProfile[] = []) {
    this.items = items;
  }

  async findByUserId(userId: string): Promise<UserProfile[]> {
    return this.items.filter((item) => item.id === userId);
  }
}
