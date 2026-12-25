// Kompatibilitas sementara: nama tipe lama dipertahankan untuk UI yang sudah ada.
// Sumber kanonik ada di domain/entities.
import type {
  Wishlist,
  WishlistContribution,
  WishlistMember,
} from "../domain/entities/wishlist.ts";

export type iWishlist = Wishlist;
export type iWishlistContribution = WishlistContribution;
export type iWishlistMember = WishlistMember;
