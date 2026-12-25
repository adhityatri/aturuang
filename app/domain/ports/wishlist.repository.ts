import type {
  CreateWishlistInput,
  UpdateWishlistInput,
  Wishlist,
} from "../entities/wishlist.ts";

export interface WishlistRepository {
  listAll(): Promise<Wishlist[]>;
  findById(id: string): Promise<Wishlist>;
  create(input: {
    userId: string;
    wishlist: CreateWishlistInput;
  }): Promise<Wishlist>;
  update(input: {
    id: string;
    changes: UpdateWishlistInput;
  }): Promise<Wishlist>;
}
