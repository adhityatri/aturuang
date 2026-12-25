import { AppError } from "../../domain/errors.ts";
import type { WishlistMemberRepository } from "../../domain/ports/wishlist-member.repository.ts";

export interface AddWishlistMemberInput {
  wishlistId: string;
  email: string;
}

export class AddWishlistMember {
  private readonly repository: WishlistMemberRepository;

  constructor(repository: WishlistMemberRepository) {
    this.repository = repository;
  }

  async execute(input: AddWishlistMemberInput): Promise<void> {
    const found = await this.repository.findUserByEmail(
      input.email.trim().toLowerCase(),
    );
    const user = Array.isArray(found) ? found[0] : found;
    const userId = (user as { id?: string } | null | undefined)?.id;

    if (!userId) {
      throw new AppError("Email tidak ditemukan", "NOT_FOUND");
    }

    await this.repository.addMember({
      wishlistId: input.wishlistId,
      userId,
    });
  }
}
