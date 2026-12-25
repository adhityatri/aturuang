import type { UpdateProfileInput } from "../entities/profile.ts";

export interface AccountRepository {
  updateProfileMetadata(input: UpdateProfileInput): Promise<unknown>;
}
