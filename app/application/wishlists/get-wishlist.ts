import type { Wishlist } from "../../domain/entities/wishlist.ts";
import type { WishlistRepository } from "../../domain/ports/wishlist.repository.ts";

export interface GetWishlistInput {
  id: string;
}

export class GetWishlist {
  private readonly repository: WishlistRepository;

  constructor(repository: WishlistRepository) {
    this.repository = repository;
  }

  async execute(input: GetWishlistInput): Promise<Wishlist> {
    return this.repository.findById(input.id);
  }
}
