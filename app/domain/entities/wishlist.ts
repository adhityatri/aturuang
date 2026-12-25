export interface Wishlist {
  id: string;
  user_id: string;
  wallet_id?: string;
  name: string;
  target_amount: number;
  current_amount: number;
  notes?: string;
  created_at: string;
  updated_at: string;
}

export interface CreateWishlistInput {
  name: string;
  target_amount: number;
  wallet_id?: string;
  notes?: string;
}

export type UpdateWishlistInput = Partial<{
  name: string;
  target_amount: number;
  wallet_id: string | null;
  notes: string | null;
}>;

export interface WishlistContribution {
  id: string;
  wishlist_id: string;
  user_id: string;
  amount: number;
  note?: string;
  created_at: string;
  creator_name?: string | null;
}

export interface WishlistMember {
  id: string;
  wishlist_id: string;
  user_id: string;
  email: string;
  created_at: string;
}
