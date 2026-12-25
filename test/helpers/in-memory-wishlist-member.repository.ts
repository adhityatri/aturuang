import type { WishlistMember } from "../../app/domain/entities/wishlist.ts";
import type { WishlistMemberRepository } from "../../app/domain/ports/wishlist-member.repository.ts";

export class InMemoryWishlistMemberRepository implements WishlistMemberRepository {
  members: WishlistMember[] = [];
  usersByEmail: Record<string, { id: string } | null> = {};
  lastSearchedEmail: string | null = null;

  async listMembers(wishlistId: string): Promise<WishlistMember[]> {
    return this.members.filter((member) => member.wishlist_id === wishlistId);
  }

  async findUserByEmail(email: string): Promise<unknown> {
    this.lastSearchedEmail = email;
    return this.usersByEmail[email] ?? null;
  }

  async addMember(input: { wishlistId: string; userId: string }): Promise<void> {
    const member: WishlistMember = {
      id: `member-${this.members.length + 1}`,
      wishlist_id: input.wishlistId,
      user_id: input.userId,
      email: "",
      created_at: new Date().toISOString(),
    };
    this.members = [...this.members, member];
  }

  async removeMember(memberId: string): Promise<void> {
    this.members = this.members.filter((member) => member.id !== memberId);
  }
}
