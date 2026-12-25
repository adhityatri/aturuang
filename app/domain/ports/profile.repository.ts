import type { UserProfile } from "../entities/profile.ts";

export interface ProfileRepository {
  findByUserId(userId: string): Promise<UserProfile[]>;
}
