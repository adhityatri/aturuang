import type { Wishlist } from "../../domain/entities/wishlist.ts";
import type { WishlistRepository } from "../../domain/ports/wishlist.repository.ts";

export interface ListWishlistsInput {
  userId: string;
}

export class ListWishlists {
  private readonly repository: WishlistRepository;

  constructor(repository: WishlistRepository) {
    this.repository = repository;
  }

  async execute(input: ListWishlistsInput): Promise<Wishlist[]> {
    if (!input.userId) return [];
    return this.repository.listAll();
  }
}
