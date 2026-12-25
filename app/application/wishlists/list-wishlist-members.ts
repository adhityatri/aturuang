import type { WishlistMember } from "../../domain/entities/wishlist.ts";
import type { WishlistMemberRepository } from "../../domain/ports/wishlist-member.repository.ts";

export interface ListWishlistMembersInput {
  wishlistId: string;
}

export class ListWishlistMembers {
  private readonly repository: WishlistMemberRepository;

  constructor(repository: WishlistMemberRepository) {
    this.repository = repository;
  }

  async execute(input: ListWishlistMembersInput): Promise<WishlistMember[]> {
    return this.repository.listMembers(input.wishlistId);
  }
}
