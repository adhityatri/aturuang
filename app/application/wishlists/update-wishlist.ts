import type {
  UpdateWishlistInput as UpdateWishlistPayload,
  Wishlist,
} from "../../domain/entities/wishlist.ts";
import type { WishlistRepository } from "../../domain/ports/wishlist.repository.ts";

export interface UpdateWishlistInput {
  id: string;
  changes: UpdateWishlistPayload;
}

export class UpdateWishlist {
  private readonly repository: WishlistRepository;

  constructor(repository: WishlistRepository) {
    this.repository = repository;
  }

  async execute(input: UpdateWishlistInput): Promise<Wishlist> {
    return this.repository.update({
      id: input.id,
      changes: input.changes,
    });
  }
}
