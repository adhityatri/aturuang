import type {
  CreateWishlistInput,
  UpdateWishlistInput,
  Wishlist,
} from "../../app/domain/entities/wishlist.ts";
import type { WishlistRepository } from "../../app/domain/ports/wishlist.repository.ts";

export class InMemoryWishlistRepository implements WishlistRepository {
  wishlists: Wishlist[];

  constructor(wishlists: Wishlist[] = []) {
    this.wishlists = wishlists.map((wishlist) => ({ ...wishlist }));
  }

  async listAll(): Promise<Wishlist[]> {
    return this.wishlists;
  }

  async findById(id: string): Promise<Wishlist> {
    const wishlist = this.wishlists.find((item) => item.id === id);
    if (!wishlist) throw new Error("Wishlist not found");
    return wishlist;
  }

  async create(input: {
    userId: string;
    wishlist: CreateWishlistInput;
  }): Promise<Wishlist> {
    const now = new Date().toISOString();
    const created: Wishlist = {
      id: `wishlist-${this.wishlists.length + 1}`,
      user_id: input.userId,
      wallet_id: input.wishlist.wallet_id,
      name: input.wishlist.name,
      target_amount: input.wishlist.target_amount,
      current_amount: 0,
      notes: input.wishlist.notes,
      created_at: now,
      updated_at: now,
    };
    this.wishlists = [created, ...this.wishlists];
    return created;
  }

  async update(input: {
    id: string;
    changes: UpdateWishlistInput;
  }): Promise<Wishlist> {
    const index = this.wishlists.findIndex((item) => item.id === input.id);
    if (index === -1) throw new Error("Wishlist not found");

    const updated: Wishlist = { ...this.wishlists[index] };
    if (input.changes.name !== undefined) updated.name = input.changes.name;
    if (input.changes.target_amount !== undefined) {
      updated.target_amount = input.changes.target_amount;
    }
    if (input.changes.wallet_id !== undefined) {
      updated.wallet_id = input.changes.wallet_id ?? undefined;
    }
    if (input.changes.notes !== undefined) {
      updated.notes = input.changes.notes ?? undefined;
    }
    this.wishlists = this.wishlists.map((item, i) =>
      i === index ? updated : item,
    );
    return updated;
  }
}
