import type {
  CreateWishlistInput,
  Wishlist,
} from "../../domain/entities/wishlist.ts";
import type { WishlistRepository } from "../../domain/ports/wishlist.repository.ts";

export interface AddWishlistInput {
  userId: string;
  wishlist: CreateWishlistInput;
}

export class AddWishlist {
  private readonly repository: WishlistRepository;

  constructor(repository: WishlistRepository) {
    this.repository = repository;
  }

  async execute(input: AddWishlistInput): Promise<Wishlist> {
    return this.repository.create({
      userId: input.userId,
      wishlist: input.wishlist,
    });
  }
}
