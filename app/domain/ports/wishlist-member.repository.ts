import type { WishlistMember } from "../entities/wishlist.ts";

export interface WishlistMemberRepository {
  listMembers(wishlistId: string): Promise<WishlistMember[]>;
  findUserByEmail(email: string): Promise<unknown>;
  addMember(input: { wishlistId: string; userId: string }): Promise<void>;
  removeMember(memberId: string): Promise<void>;
}
