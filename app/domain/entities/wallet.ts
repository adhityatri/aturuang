export interface Wallet {
  id: string;
  name: string;
  amount: number;
  created_at: string;
}

export type WalletMemberRole = "editor" | "viewer";

export interface WalletMember {
  id: string;
  wallet_id: string;
  user_id: string;
  email: string;
  role: WalletMemberRole;
  created_at: string;
}

export interface CreateWalletInput {
  name: string;
  amount: number;
}
