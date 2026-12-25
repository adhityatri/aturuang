import type { WishlistMemberRepository } from "../../domain/ports/wishlist-member.repository.ts";

export interface RemoveWishlistMemberInput {
  memberId: string;
}

export class RemoveWishlistMember {
  private readonly repository: WishlistMemberRepository;

  constructor(repository: WishlistMemberRepository) {
    this.repository = repository;
  }

  async execute(input: RemoveWishlistMemberInput): Promise<void> {
    await this.repository.removeMember(input.memberId);
  }
}
