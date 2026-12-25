import type {
  CreateWishlistInput,
  UpdateWishlistInput,
  Wishlist,
} from "~/domain/entities/wishlist";
import type { WishlistRepository } from "~/domain/ports/wishlist.repository";

type SupabaseClientLike = ReturnType<typeof useSupabaseClient>;

export class SupabaseWishlistRepository implements WishlistRepository {
  private readonly client: SupabaseClientLike;

  constructor(client: SupabaseClientLike) {
    this.client = client;
  }

  async listAll(): Promise<Wishlist[]> {
    const { data, error } = await this.client
      .from("wishlist")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) throw error;
    return (data as Wishlist[]) || [];
  }

  async findById(id: string): Promise<Wishlist> {
    const { data, error } = await this.client
      .from("wishlist")
      .select("*")
      .eq("id", id)
      .single();

    if (error) throw error;
    return data as Wishlist;
  }

  async create(input: {
    userId: string;
    wishlist: CreateWishlistInput;
  }): Promise<Wishlist> {
    const { data, error } = await this.client
      .from("wishlist")
      .insert({
        user_id: input.userId,
        wallet_id: input.wishlist.wallet_id || null,
        name: input.wishlist.name,
        target_amount: input.wishlist.target_amount,
        current_amount: 0,
        notes: input.wishlist.notes || null,
      })
      .select()
      .single();

    if (error) throw error;
    return data as Wishlist;
  }

  async update(input: {
    id: string;
    changes: UpdateWishlistInput;
  }): Promise<Wishlist> {
    const { data, error } = await this.client
      .from("wishlist")
      .update(input.changes)
      .eq("id", input.id)
      .select()
      .single();

    if (error) throw error;
    return data as Wishlist;
  }
}
